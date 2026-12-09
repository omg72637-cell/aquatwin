import { describe, expect, it } from 'vitest'
import {
  buildDefaultScenarios,
  DEFAULT_WATER_CONFIG,
  simulateAllScenarios,
  simulateScenario,
} from '../src/features/aquatwin/calculations/scenarioEngine'
import sampleCampus from '../src/features/aquatwin/data/sampleCampus.json'
import sampleForecast from '../src/features/aquatwin/data/sampleForecast.json'
import sampleRainfall from '../src/features/aquatwin/data/sampleRainfall.json'
import type {
  Building,
  MonthlyRainfall,
  WaterConfiguration,
} from '../src/features/aquatwin/types/aquatwin'

const sampleBuildings = sampleCampus.buildings as Building[]
const sampleMonths = sampleRainfall as MonthlyRainfall[]

const singleTestBuilding: Building[] = [
  {
    id: 'test-b1',
    name: 'Test Block',
    category: 'Academic',
    roofAreaM2: 100,
    runoffCoefficient: 0.8,
    occupants: 100,
    litresPerPersonPerDay: 40,
    occupancyFactor: 1,
    included: true,
  },
]

describe('Scenario Engine Audit Suite', () => {
  it('1. Baseline scenario uses zero rainwater and zero greywater across all months', () => {
    const [baseline] = simulateAllScenarios(
      sampleBuildings,
      sampleMonths,
      DEFAULT_WATER_CONFIG,
    )

    expect(baseline.scenarioId).toBe('baseline')
    expect(baseline.enableRainwater).toBe(false)
    expect(baseline.enableGreywater).toBe(false)
    expect(baseline.annualGrossRunoffLitres).toBe(0)
    expect(baseline.annualCollectedLitres).toBe(0)
    expect(baseline.annualRainwaterUsedLitres).toBe(0)
    expect(baseline.annualGreywaterReusedLitres).toBe(0)
    expect(baseline.annualFreshwaterOffsetLitres).toBe(0)
    expect(baseline.annualOverflowLitres).toBe(0)
    expect(baseline.endingStorageLitres).toBe(0)
    expect(baseline.freshwaterReductionPct).toBe(0)
    expect(baseline.nonPotableCoveragePct).toBe(0)
    expect(baseline.annualFreshwaterDemandLitres).toBeCloseTo(
      baseline.annualTotalDemandLitres,
      6,
    )

    for (const m of baseline.monthlyBreakdown) {
      expect(m.rainwaterUsedLitres).toBe(0)
      expect(m.greywaterReusedLitres).toBe(0)
      expect(m.startingStorageLitres).toBe(0)
      expect(m.endingStorageLitres).toBe(0)
    }
  })

  it('2. Rainwater-only scenario tracks inflow, overflow, carry-over, and mass balance accurately', () => {
    // Daily demand = 100 * 40 * 1 = 4,000 L/day. Non-potable share 0.5 => 2,000 L/day.
    // 1-day months for exact hand calculation: non-potable demand = 2,000 L/month.
    const twoMonths: MonthlyRainfall[] = [
      { month: 'M1', monthIndex: 0, rainfallMm: 100, days: 1 }, // Runoff = 100 * 100 * 0.8 = 8,000 L
      { month: 'M2', monthIndex: 1, rainfallMm: 0, days: 1 },   // Runoff = 0 L
    ]
    const config: WaterConfiguration = {
      tankCapacityLitres: 5000,
      initialTankLevelLitres: 1000,
      nonPotableDemandShare: 0.5,
      greywaterGenerationShare: 0.6,
      greywaterRecoveryEfficiency: 0.8,
      greywaterTreatmentCapacityLPerDay: 5000,
    }

    const [, rainwater] = simulateAllScenarios(singleTestBuilding, twoMonths, config)

    expect(rainwater.annualGreywaterReusedLitres).toBe(0)

    const [m1, m2] = rainwater.monthlyBreakdown
    // M1: start 1,000 + 8,000 = 9,000 -> overflow 4,000, avail 5,000, accepted 4,000, used 2,000, end 3,000
    expect(m1.grossRunoffLitres).toBe(8000)
    expect(m1.overflowLitres).toBe(4000)
    expect(m1.acceptedInflowLitres).toBe(4000)
    expect(m1.rainwaterUsedLitres).toBe(2000)
    expect(m1.endingStorageLitres).toBe(3000)

    // M2: start 3,000 + 0 = 3,000 -> overflow 0, used 2,000, end 1,000
    expect(m2.startingStorageLitres).toBe(3000)
    expect(m2.rainwaterUsedLitres).toBe(2000)
    expect(m2.endingStorageLitres).toBe(1000)

    // Annual mass conservation on full 12-month Pune dataset
    const [, fullRainwater] = simulateAllScenarios(
      sampleBuildings,
      sampleMonths,
      DEFAULT_WATER_CONFIG,
    )
    expect(fullRainwater.annualGrossRunoffLitres).toBeCloseTo(
      fullRainwater.annualCollectedLitres + fullRainwater.annualOverflowLitres,
      4,
    )
    expect(
      DEFAULT_WATER_CONFIG.initialTankLevelLitres + fullRainwater.annualCollectedLitres,
    ).toBeCloseTo(
      fullRainwater.annualRainwaterUsedLitres + fullRainwater.endingStorageLitres,
      4,
    )
  })

  it('3 & 4. Combined scenario dispatches greywater first, then rainwater, without double counting', () => {
    // Total demand/day = 4,000 L. Non-potable share 0.5 => 2,000 L/day.
    // Greywater potential = 4,000 * 0.5 = 2,000 * 0.6 = 1,200 L/day (cap 5,000 L/day).
    const twoMonths: MonthlyRainfall[] = [
      { month: 'M1', monthIndex: 0, rainfallMm: 100, days: 1 }, // Runoff = 8,000 L
      { month: 'M2', monthIndex: 1, rainfallMm: 0, days: 1 },   // Runoff = 0 L
    ]
    const config: WaterConfiguration = {
      tankCapacityLitres: 5000,
      initialTankLevelLitres: 0,
      nonPotableDemandShare: 0.5,
      greywaterGenerationShare: 0.5,
      greywaterRecoveryEfficiency: 0.6,
      greywaterTreatmentCapacityLPerDay: 5000,
    }

    const [, , combined] = simulateAllScenarios(singleTestBuilding, twoMonths, config)
    const [m1, m2] = combined.monthlyBreakdown

    // M1: greywater supplies 1,200 L first -> rainwater supplies only remaining 800 L -> tank keeps 4,200 L!
    expect(m1.greywaterReusedLitres).toBe(1200)
    expect(m1.rainwaterUsedLitres).toBe(800)
    expect(m1.freshwaterOffsetLitres).toBe(2000)
    expect(m1.endingStorageLitres).toBe(4200)

    // M2: greywater supplies 1,200 L, rainwater supplies remaining 800 L from carried-over 4,200 L -> end 3,400 L
    expect(m2.startingStorageLitres).toBe(4200)
    expect(m2.greywaterReusedLitres).toBe(1200)
    expect(m2.rainwaterUsedLitres).toBe(800)
    expect(m2.endingStorageLitres).toBe(3400)

    // Offset never exceeds non-potable or total demand; never counts runoff or ending storage
    expect(combined.annualFreshwaterOffsetLitres).toBeLessThanOrEqual(
      combined.annualNonPotableDemandLitres + 1e-6,
    )
    expect(combined.annualFreshwaterOffsetLitres).toBeLessThanOrEqual(
      combined.annualTotalDemandLitres + 1e-6,
    )
    expect(combined.annualFreshwaterOffsetLitres).toBeCloseTo(
      combined.annualRainwaterUsedLitres + combined.annualGreywaterReusedLitres,
      6,
    )
    expect(
      combined.annualFreshwaterOffsetLitres + combined.annualFreshwaterDemandLitres,
    ).toBeCloseTo(combined.annualTotalDemandLitres, 6)
  })

  it('5 & 6. Carries storage chronologically even with unsorted rainfall and respects tank capacity bounds', () => {
    const reversedMonths = [...sampleMonths].reverse()
    const scenariosSorted = simulateAllScenarios(
      sampleBuildings,
      sampleMonths,
      DEFAULT_WATER_CONFIG,
    )
    const scenariosUnsorted = simulateAllScenarios(
      sampleBuildings,
      reversedMonths,
      DEFAULT_WATER_CONFIG,
    )

    expect(scenariosUnsorted).toEqual(scenariosSorted)

    for (const scenario of scenariosSorted) {
      const months = scenario.monthlyBreakdown
      for (let i = 0; i < months.length; i += 1) {
        expect(months[i].startingStorageLitres).toBeGreaterThanOrEqual(0)
        expect(months[i].startingStorageLitres).toBeLessThanOrEqual(
          scenario.tankCapacityLitres + 1e-6,
        )
        expect(months[i].endingStorageLitres).toBeGreaterThanOrEqual(0)
        expect(months[i].endingStorageLitres).toBeLessThanOrEqual(
          scenario.tankCapacityLitres + 1e-6,
        )
        if (i < months.length - 1) {
          expect(months[i].endingStorageLitres).toBeCloseTo(
            months[i + 1].startingStorageLitres,
            6,
          )
        }
      }
    }
  })

  it('7 & 8. Safely handles zero demand, zero rainfall, zero tank capacity, and invalid/NaN/negative inputs', () => {
    // Zero rainfall across 12 months
    const zeroRainMonths = sampleMonths.map((m) => ({ ...m, rainfallMm: 0 }))
    const zeroRainResults = simulateAllScenarios(
      sampleBuildings,
      zeroRainMonths,
      { ...DEFAULT_WATER_CONFIG, initialTankLevelLitres: 0 },
    )
    expect(zeroRainResults[1].annualGrossRunoffLitres).toBe(0)
    expect(zeroRainResults[1].annualRainwaterUsedLitres).toBe(0)
    expect(zeroRainResults[1].annualOverflowLitres).toBe(0)

    // Zero tank capacity (even with non-zero initialTankLevelLitres)
    const zeroTankResults = simulateAllScenarios(sampleBuildings, sampleMonths, {
      ...DEFAULT_WATER_CONFIG,
      tankCapacityLitres: 0,
      initialTankLevelLitres: 10000,
    })
    for (const res of zeroTankResults) {
      expect(res.tankCapacityLitres).toBe(0)
      expect(res.endingStorageLitres).toBe(0)
      expect(res.finalTankFillPct).toBe(0)
      expect(res.annualRainwaterUsedLitres).toBe(0)
      if (res.enableRainwater) {
        expect(res.annualOverflowLitres).toBeCloseTo(res.annualGrossRunoffLitres, 4)
      }
    }

    // All buildings excluded / empty array -> zero demand
    const excludedResults = simulateAllScenarios(
      sampleBuildings.map((b) => ({ ...b, included: false })),
      sampleMonths,
      DEFAULT_WATER_CONFIG,
    )
    for (const res of excludedResults) {
      expect(res.annualTotalDemandLitres).toBe(0)
      expect(res.annualFreshwaterOffsetLitres).toBe(0)
      expect(res.freshwaterReductionPct).toBe(0)
      expect(res.nonPotableCoveragePct).toBe(0)
    }

    // Corrupt / NaN / Infinity / negative / out-of-range inputs
    const corruptBuildings: Building[] = [
      {
        id: 'bad',
        name: 'Corrupt',
        category: 'Test',
        roofAreaM2: Number.NaN,
        runoffCoefficient: 5,
        occupants: -100,
        litresPerPersonPerDay: Number.POSITIVE_INFINITY,
        occupancyFactor: -0.5,
        included: true,
      },
    ]
    const corruptConfig: WaterConfiguration = {
      tankCapacityLitres: -500,
      initialTankLevelLitres: 9999,
      nonPotableDemandShare: 2,
      greywaterGenerationShare: Number.NaN,
      greywaterRecoveryEfficiency: -1,
      greywaterTreatmentCapacityLPerDay: Number.POSITIVE_INFINITY,
    }
    const corruptScenario = buildDefaultScenarios(corruptConfig)[2]
    const safeResult = simulateScenario(corruptBuildings, sampleMonths, corruptScenario)

    expect(Number.isFinite(safeResult.annualGrossRunoffLitres)).toBe(true)
    expect(Number.isFinite(safeResult.annualFreshwaterOffsetLitres)).toBe(true)
    expect(Number.isFinite(safeResult.nonPotableCoveragePct)).toBe(true)
    expect(Number.isFinite(safeResult.freshwaterReductionPct)).toBe(true)
    expect(safeResult.endingStorageLitres).toBe(0)
    expect(safeResult.annualFreshwaterOffsetLitres).toBeLessThanOrEqual(
      safeResult.annualTotalDemandLitres + 1e-6,
    )
  })

  it('10. Keeps 12-month sample rainfall dataset distinct from 7-day sample forecast', () => {
    expect(sampleMonths).toHaveLength(12)
    expect(sampleForecast.daily).toHaveLength(7)
    const annualMm = sampleMonths.reduce((sum, m) => sum + m.rainfallMm, 0)
    expect(annualMm).toBeGreaterThan(sampleForecast.total7DayMm)
  })
})
