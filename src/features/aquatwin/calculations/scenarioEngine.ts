import type {
  Building,
  MonthlyBalanceResult,
  MonthlyRainfall,
  ScenarioConfiguration,
  ScenarioResult,
  WaterConfiguration,
} from '../types/aquatwin'
import { clampRange, clampRatio, sanitizeNonNegative } from './validation'
import {
  calculateCampusDailyDemand,
  calculateGreywaterReuse,
  calculateRoofSummary,
  calculateRunoff,
  safePercentage,
  stepTankBalance,
} from './waterEngine'

export const DEFAULT_WATER_CONFIG: WaterConfiguration = {
  tankCapacityLitres: 250000,
  initialTankLevelLitres: 25000,
  nonPotableDemandShare: 0.45,
  greywaterGenerationShare: 0.55,
  greywaterRecoveryEfficiency: 0.78,
  greywaterTreatmentCapacityLPerDay: 28000,
}

export function buildDefaultScenarios(
  waterConfig: WaterConfiguration = DEFAULT_WATER_CONFIG,
): ScenarioConfiguration[] {
  return [
    {
      id: 'baseline',
      name: 'Current System',
      description:
        'Conventional municipal/freshwater supply with no rainwater harvesting or greywater reuse.',
      enableRainwater: false,
      enableGreywater: false,
      waterConfig,
    },
    {
      id: 'rainwater',
      name: 'Rainwater Harvesting',
      description:
        'Captures roof runoff into one shared campus storage tank for non-potable demand.',
      enableRainwater: true,
      enableGreywater: false,
      waterConfig,
    },
    {
      id: 'combined',
      name: 'Rainwater + Greywater',
      description:
        'Dispatches treated greywater first, then stored rainwater for remaining non-potable demand.',
      enableRainwater: true,
      enableGreywater: true,
      waterConfig,
    },
  ]
}

/**
 * Simulates 12-month sequential water balance for a campus and scenario configuration.
 * Combined dispatch order: greywater first, then rainwater for remaining non-potable demand.
 */
export function simulateScenario(
  buildings: readonly Building[],
  rainfallProfile: readonly MonthlyRainfall[],
  scenario: ScenarioConfiguration,
): ScenarioResult {
  const { includedBuildingCount, totalRoofAreaM2, weightedRunoffCoefficient } =
    calculateRoofSummary(buildings)
  const campusDailyDemandLitres = calculateCampusDailyDemand(buildings)

  const config = scenario.waterConfig
  const tankCapacity = scenario.enableRainwater
    ? sanitizeNonNegative(config.tankCapacityLitres)
    : 0
  let currentStorage = scenario.enableRainwater
    ? clampRange(config.initialTankLevelLitres, 0, tankCapacity)
    : 0

  const nonPotableShare = clampRatio(config.nonPotableDemandShare)

  const sortedRainfall = [...rainfallProfile].sort(
    (a, b) => a.monthIndex - b.monthIndex,
  )

  const monthlyBreakdown: MonthlyBalanceResult[] = []

  let annualRainfallMm = 0
  let annualGrossRunoffLitres = 0
  let annualCollectedLitres = 0
  let annualRainwaterUsedLitres = 0
  let annualGreywaterReusedLitres = 0
  let annualTotalDemandLitres = 0
  let annualNonPotableDemandLitres = 0
  let annualOverflowLitres = 0

  for (const monthData of sortedRainfall) {
    const days = sanitizeNonNegative(monthData.days)
    const rainfallMm = sanitizeNonNegative(monthData.rainfallMm)
    const totalDemandLitres = campusDailyDemandLitres * days
    const nonPotableDemandLitres = totalDemandLitres * nonPotableShare

    const greywaterReusedLitres = scenario.enableGreywater
      ? calculateGreywaterReuse({
          totalDemandLitres,
          nonPotableDemandLitres,
          greywaterGenerationShare: config.greywaterGenerationShare,
          greywaterRecoveryEfficiency: config.greywaterRecoveryEfficiency,
          treatmentCapacityLPerDay: config.greywaterTreatmentCapacityLPerDay,
          daysInPeriod: days,
        }).greywaterReusedLitres
      : 0

    const remainingNonPotableDemand = Math.max(
      0,
      nonPotableDemandLitres - greywaterReusedLitres,
    )

    const grossRunoffLitres = scenario.enableRainwater
      ? calculateRunoff(rainfallMm, totalRoofAreaM2, weightedRunoffCoefficient)
      : 0

    const tankResult = scenario.enableRainwater
      ? stepTankBalance({
          startingStorageLitres: currentStorage,
          tankCapacityLitres: tankCapacity,
          grossRunoffLitres,
          remainingNonPotableDemandLitres: remainingNonPotableDemand,
        })
      : {
          startingStorageLitres: 0,
          availableBeforeUseLitres: 0,
          overflowLitres: 0,
          waterAvailableLitres: 0,
          acceptedInflowLitres: 0,
          rainwaterUsedLitres: 0,
          endingStorageLitres: 0,
        }

    currentStorage = tankResult.endingStorageLitres

    const freshwaterOffsetLitres =
      tankResult.rainwaterUsedLitres + greywaterReusedLitres
    const freshwaterDemandLitres = Math.max(
      0,
      totalDemandLitres - freshwaterOffsetLitres,
    )

    annualRainfallMm += rainfallMm
    annualGrossRunoffLitres += grossRunoffLitres
    annualCollectedLitres += tankResult.acceptedInflowLitres
    annualRainwaterUsedLitres += tankResult.rainwaterUsedLitres
    annualGreywaterReusedLitres += greywaterReusedLitres
    annualTotalDemandLitres += totalDemandLitres
    annualNonPotableDemandLitres += nonPotableDemandLitres
    annualOverflowLitres += tankResult.overflowLitres

    monthlyBreakdown.push({
      month: monthData.month,
      monthIndex: monthData.monthIndex,
      days,
      rainfallMm,
      grossRunoffLitres,
      startingStorageLitres: tankResult.startingStorageLitres,
      availableBeforeUseLitres: tankResult.availableBeforeUseLitres,
      overflowLitres: tankResult.overflowLitres,
      waterAvailableLitres: tankResult.waterAvailableLitres,
      acceptedInflowLitres: tankResult.acceptedInflowLitres,
      totalDemandLitres,
      nonPotableDemandLitres,
      greywaterReusedLitres,
      rainwaterUsedLitres: tankResult.rainwaterUsedLitres,
      endingStorageLitres: tankResult.endingStorageLitres,
      freshwaterOffsetLitres,
      freshwaterDemandLitres,
      nonPotableCoveragePct: safePercentage(
        freshwaterOffsetLitres,
        nonPotableDemandLitres,
      ),
    })
  }

  const annualFreshwaterOffsetLitres =
    annualRainwaterUsedLitres + annualGreywaterReusedLitres
  const annualFreshwaterDemandLitres = Math.max(
    0,
    annualTotalDemandLitres - annualFreshwaterOffsetLitres,
  )

  return {
    scenarioId: scenario.id,
    scenarioName: scenario.name,
    description: scenario.description,
    enableRainwater: scenario.enableRainwater,
    enableGreywater: scenario.enableGreywater,
    includedBuildingCount,
    totalRoofAreaM2,
    weightedRunoffCoefficient,
    campusDailyDemandLitres,
    annualRainfallMm,
    annualGrossRunoffLitres,
    annualCollectedLitres,
    annualRainwaterUsedLitres,
    annualGreywaterReusedLitres,
    annualFreshwaterOffsetLitres,
    annualTotalDemandLitres,
    annualNonPotableDemandLitres,
    annualFreshwaterDemandLitres,
    annualOverflowLitres,
    endingStorageLitres: currentStorage,
    tankCapacityLitres: tankCapacity,
    finalTankFillPct: safePercentage(currentStorage, tankCapacity),
    freshwaterReductionPct: safePercentage(
      annualFreshwaterOffsetLitres,
      annualTotalDemandLitres,
    ),
    nonPotableCoveragePct: safePercentage(
      annualFreshwaterOffsetLitres,
      annualNonPotableDemandLitres,
    ),
    monthlyBreakdown,
  }
}

export function simulateAllScenarios(
  buildings: readonly Building[],
  rainfallProfile: readonly MonthlyRainfall[],
  waterConfig: WaterConfiguration,
): ScenarioResult[] {
  return buildDefaultScenarios(waterConfig).map((scenario) =>
    simulateScenario(buildings, rainfallProfile, scenario),
  )
}
