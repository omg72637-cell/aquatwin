import type {
  SinglePeriodCalculatorInput,
  SinglePeriodCalculatorResult,
} from '../types/aquatwin'
import { clampRatio, sanitizeNonNegative } from './validation'
import { calculateRunoff, safePercentage, stepTankBalance } from './waterEngine'

/**
 * Pure single-period calculation used by the Water Calculator screen.
 */
export function calculateSinglePeriodWaterBalance(
  input: SinglePeriodCalculatorInput,
): SinglePeriodCalculatorResult {
  const periodDays = Math.max(1, sanitizeNonNegative(input.periodDays))
  const dailyDemand = sanitizeNonNegative(input.dailyDemandLitres)
  const nonPotableShare = clampRatio(input.nonPotableDemandShare)

  const grossRunoffLitres = calculateRunoff(
    input.rainfallMm,
    input.roofAreaM2,
    input.runoffCoefficient,
  )
  const totalPeriodDemandLitres = dailyDemand * periodDays
  const nonPotableDemandLitres = totalPeriodDemandLitres * nonPotableShare

  const tankStep = stepTankBalance({
    startingStorageLitres: input.initialStorageLitres,
    tankCapacityLitres: input.tankCapacityLitres,
    grossRunoffLitres,
    remainingNonPotableDemandLitres: nonPotableDemandLitres,
  })

  const tankCapacity = sanitizeNonNegative(input.tankCapacityLitres)

  return {
    grossRunoffLitres,
    availableBeforeUseLitres: tankStep.availableBeforeUseLitres,
    acceptedInflowLitres: tankStep.acceptedInflowLitres,
    overflowLitres: tankStep.overflowLitres,
    waterAvailableLitres: tankStep.waterAvailableLitres,
    totalPeriodDemandLitres,
    nonPotableDemandLitres,
    rainwaterUsedLitres: tankStep.rainwaterUsedLitres,
    endingStorageLitres: tankStep.endingStorageLitres,
    nonPotableCoveragePct: safePercentage(
      tankStep.rainwaterUsedLitres,
      nonPotableDemandLitres,
    ),
    tankFillPct: safePercentage(tankStep.endingStorageLitres, tankCapacity),
  }
}
