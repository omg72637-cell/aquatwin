import { describe, expect, it } from 'vitest'
import { calculateSinglePeriodWaterBalance } from '../src/features/aquatwin/calculations/calculatorEngine'
import {
  buildDefaultScenarios,
  DEFAULT_WATER_CONFIG,
  simulateAllScenarios,
  simulateScenario,
} from '../src/features/aquatwin/calculations/scenarioEngine'
import {
  validateBuilding,
  validateCalculatorInput,
  validateWaterConfiguration,
} from '../src/features/aquatwin/calculations/validation'
import {
  calculateBuildingDailyDemand,
  calculateCampusDailyDemand,
  calculateGreywaterReuse,
  calculateRunoff,
  stepTankBalance,
} from '../src/features/aquatwin/calculations/waterEngine'
import sampleCampus from '../src/features/aquatwin/data/sampleCampus.json'
import sampleRainfall from '../src/features/aquatwin/data/sampleRainfall.json'
import type { Building, MonthlyRainfall } from '../src/features/aquatwin/types/aquatwin'

const buildings = sampleCampus.buildings as Building[]
const rainfall = sampleRainfall as MonthlyRainfall[]

describe('AquaTwin Calculation Engine', () => {
  it('calculates runoff example: 10 mm x 100 m2 x 0.8 = 800 L', () => {
    expect(calculateRunoff(10, 100, 0.8)).toBeCloseTo(800, 6)
  })

  it('returns 0 L runoff when rainfall is zero', () => {
    expect(calculateRunoff(0, 1500, 0.85)).toBe(0)
  })

  it('returns 0 L runoff when runoff coefficient is zero', () => {
    expect(calculateRunoff(10, 100, 0)).toBe(0)
  })

  it('calculates tank overflow when inflow exceeds capacity', () => {
    const result = stepTankBalance({
      startingStorageLitres: 0,
      tankCapacityLitres: 500,
      grossRunoffLitres: 800,
      remainingNonPotableDemandLitres: 0,
    })

    expect(result.overflowLitres).toBe(300)
    expect(result.waterAvailableLitres).toBe(500)
    expect(result.acceptedInflowLitres).toBe(500)
    expect(result.endingStorageLitres).toBe(500)
  })

  it('draws from tank up to remaining non-potable demand', () => {
    const result = stepTankBalance({
      startingStorageLitres: 500,
      tankCapacityLitres: 500,
      grossRunoffLitres: 0,
      remainingNonPotableDemandLitres: 400,
    })

    expect(result.waterAvailableLitres).toBe(500)
    expect(result.rainwaterUsedLitres).toBe(400)
    expect(result.endingStorageLitres).toBe(100)
  })

  it('calculates building and campus daily demand for included buildings only', () => {
    const testBuildings: Building[] = [
      {
        id: 'b1',
        name: 'B1',
        category: 'Academic',
        roofAreaM2: 100,
        runoffCoefficient: 0.8,
        occupants: 200,
        litresPerPersonPerDay: 50,
        occupancyFactor: 0.5,
        included: true,
      },
      {
        id: 'b2',
        name: 'B2',
        category: 'Hostel',
        roofAreaM2: 200,
        runoffCoefficient: 0.8,
        occupants: 100,
        litresPerPersonPerDay: 100,
        occupancyFactor: 1,
        included: false,
      },
    ]

    expect(calculateBuildingDailyDemand(testBuildings[0])).toBe(5000)
    expect(calculateBuildingDailyDemand(testBuildings[1])).toBe(0)
    expect(calculateCampusDailyDemand(testBuildings)).toBe(5000)
  })

  it('caps greywater reuse at treatment capacity when potential exceeds capacity', () => {
    const result = calculateGreywaterReuse({
      totalDemandLitres: 100000,
      nonPotableDemandLitres: 60000,
      greywaterGenerationShare: 0.7,
      greywaterRecoveryEfficiency: 0.9,
      treatmentCapacityLPerDay: 1000,
      daysInPeriod: 30,
    })

    expect(result.potentialGreywaterLitres).toBe(70000)
    expect(result.recoverableGreywaterLitres).toBe(63000)
    expect(result.treatmentCapacityPeriodLitres).toBe(30000)
    expect(result.greywaterReusedLitres).toBe(30000)
  })

  it('produces zero rainwater and greywater use in the baseline scenario', () => {
    const [baseline] = simulateAllScenarios(buildings, rainfall, DEFAULT_WATER_CONFIG)

    expect(baseline.scenarioId).toBe('baseline')
    expect(baseline.annualRainwaterUsedLitres).toBe(0)
    expect(baseline.annualGreywaterReusedLitres).toBe(0)
    expect(baseline.annualFreshwaterOffsetLitres).toBe(0)
    expect(baseline.annualFreshwaterDemandLitres).toBeCloseTo(
      baseline.annualTotalDemandLitres,
      6,
    )
    expect(baseline.endingStorageLitres).toBe(0)
  })

  it('never exceeds non-potable demand or double counts in the combined scenario', () => {
    const [, rainwaterOnly, combined] = simulateAllScenarios(
      buildings,
      rainfall,
      {
        ...DEFAULT_WATER_CONFIG,
        greywaterTreatmentCapacityLPerDay: 200000,
      },
    )

    expect(combined.scenarioId).toBe('combined')
    expect(combined.annualFreshwaterOffsetLitres).toBeLessThanOrEqual(
      combined.annualNonPotableDemandLitres + 1e-6,
    )
    for (const month of combined.monthlyBreakdown) {
      expect(month.rainwaterUsedLitres + month.greywaterReusedLitres).toBeLessThanOrEqual(
        month.nonPotableDemandLitres + 1e-6,
      )
      expect(month.freshwaterDemandLitres + month.freshwaterOffsetLitres).toBeCloseTo(
        month.totalDemandLitres,
        4,
      )
    }
    // Combined should provide at least as much offset as rainwater-only
    expect(combined.annualFreshwaterOffsetLitres).toBeGreaterThanOrEqual(
      rainwaterOnly.annualFreshwaterOffsetLitres,
    )
  })

  it('maintains tank invariant: storage is always between 0 and tank capacity', () => {
    const results = simulateAllScenarios(buildings, rainfall, {
      ...DEFAULT_WATER_CONFIG,
      tankCapacityLitres: 50000,
      initialTankLevelLitres: 50000,
    })

    for (const scenario of results) {
      for (const month of scenario.monthlyBreakdown) {
        expect(month.startingStorageLitres).toBeGreaterThanOrEqual(0)
        expect(month.startingStorageLitres).toBeLessThanOrEqual(
          scenario.tankCapacityLitres + 1e-6,
        )
        expect(month.endingStorageLitres).toBeGreaterThanOrEqual(0)
        expect(month.endingStorageLitres).toBeLessThanOrEqual(
          scenario.tankCapacityLitres + 1e-6,
        )
      }
    }
  })

  it('is deterministic / repeatable for identical inputs', () => {
    const scenario = buildDefaultScenarios(DEFAULT_WATER_CONFIG)[2]
    const first = simulateScenario(buildings, rainfall, scenario)
    const second = simulateScenario(buildings, rainfall, scenario)
    expect(first).toEqual(second)
  })

  it('handles zero total demand safely without NaN or Infinity', () => {
    const zeroBuildings = buildings.map((b) => ({ ...b, occupants: 0 }))
    const results = simulateAllScenarios(zeroBuildings, rainfall, DEFAULT_WATER_CONFIG)

    for (const result of results) {
      expect(result.annualTotalDemandLitres).toBe(0)
      expect(result.freshwaterReductionPct).toBe(0)
      expect(result.nonPotableCoveragePct).toBe(0)
      expect(Number.isFinite(result.annualFreshwaterOffsetLitres)).toBe(true)
      expect(Number.isNaN(result.nonPotableCoveragePct)).toBe(false)
    }

    const calc = calculateSinglePeriodWaterBalance({
      rainfallMm: 50,
      roofAreaM2: 1000,
      runoffCoefficient: 0.8,
      tankCapacityLitres: 0,
      initialStorageLitres: 0,
      dailyDemandLitres: 0,
      periodDays: 30,
      nonPotableDemandShare: 0.4,
    })
    expect(calc.nonPotableCoveragePct).toBe(0)
    expect(calc.tankFillPct).toBe(0)
    expect(Number.isFinite(calc.overflowLitres)).toBe(true)
  })

  it('flags invalid inputs in validation helpers and clamps safely in math', () => {
    expect(
      validateBuilding({
        ...buildings[0],
        roofAreaM2: -10,
        runoffCoefficient: 1.5,
      }),
    ).toHaveLength(2)

    expect(
      validateWaterConfiguration({
        ...DEFAULT_WATER_CONFIG,
        tankCapacityLitres: 1000,
        initialTankLevelLitres: 1500,
      }),
    ).toHaveLength(1)

    expect(
      validateCalculatorInput({
        rainfallMm: -5,
        roofAreaM2: 100,
        runoffCoefficient: 0.8,
        tankCapacityLitres: 1000,
        initialStorageLitres: 200,
        dailyDemandLitres: 500,
        periodDays: 0,
        nonPotableDemandShare: 0.5,
      }),
    ).toHaveLength(2)

    expect(calculateRunoff(-20, 100, 0.8)).toBe(0)
    expect(calculateRunoff(10, 100, 2)).toBe(1000)
  })
})
