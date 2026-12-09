import type { Building } from '../types/aquatwin'
import { clampRange, clampRatio, sanitizeNonNegative } from './validation'

/**
 * Formula 1 - Gross rainwater runoff (Litres)
 * 1 mm rain on 1 m2 roof equals 1 L before applying runoff coefficient.
 */
export function calculateRunoff(
  rainfallMm: number,
  roofAreaM2: number,
  coefficient: number,
): number {
  const rain = sanitizeNonNegative(rainfallMm)
  const area = sanitizeNonNegative(roofAreaM2)
  const coeff = clampRatio(coefficient)
  return rain * area * coeff
}

/**
 * Formula 2 - Daily water demand for a single building (Litres/day).
 */
export function calculateBuildingDailyDemand(building: Building): number {
  if (!building.included) {
    return 0
  }
  const occupants = sanitizeNonNegative(building.occupants)
  const lppd = sanitizeNonNegative(building.litresPerPersonPerDay)
  const occupancyFactor = clampRatio(building.occupancyFactor)
  return occupants * lppd * occupancyFactor
}

/**
 * Total daily campus demand across all included buildings (Litres/day).
 */
export function calculateCampusDailyDemand(buildings: readonly Building[]): number {
  return buildings.reduce(
    (sum, building) => sum + calculateBuildingDailyDemand(building),
    0,
  )
}

/**
 * Aggregate roof area (m2) and area-weighted runoff coefficient for included buildings.
 */
export function calculateRoofSummary(buildings: readonly Building[]): {
  includedBuildingCount: number
  totalRoofAreaM2: number
  weightedRunoffCoefficient: number
} {
  let includedBuildingCount = 0
  let totalRoofAreaM2 = 0
  let weightedCoefficientNumerator = 0

  for (const building of buildings) {
    if (!building.included) continue
    includedBuildingCount += 1
    const area = sanitizeNonNegative(building.roofAreaM2)
    const coeff = clampRatio(building.runoffCoefficient)
    totalRoofAreaM2 += area
    weightedCoefficientNumerator += area * coeff
  }

  const weightedRunoffCoefficient =
    totalRoofAreaM2 > 0 ? weightedCoefficientNumerator / totalRoofAreaM2 : 0

  return {
    includedBuildingCount,
    totalRoofAreaM2,
    weightedRunoffCoefficient,
  }
}

export interface TankStepInput {
  startingStorageLitres: number
  tankCapacityLitres: number
  grossRunoffLitres: number
  remainingNonPotableDemandLitres: number
}

export interface TankStepResult {
  startingStorageLitres: number
  availableBeforeUseLitres: number
  overflowLitres: number
  waterAvailableLitres: number
  acceptedInflowLitres: number
  rainwaterUsedLitres: number
  endingStorageLitres: number
}

/**
 * Formula 3 - Single-step shared tank balance.
 * Storage is always bounded within [0, tankCapacityLitres].
 */
export function stepTankBalance(input: TankStepInput): TankStepResult {
  const tankCapacity = sanitizeNonNegative(input.tankCapacityLitres)
  const startingStorage = clampRange(input.startingStorageLitres, 0, tankCapacity)
  const inflow = sanitizeNonNegative(input.grossRunoffLitres)
  const remainingDemand = sanitizeNonNegative(input.remainingNonPotableDemandLitres)

  const availableBeforeUse = startingStorage + inflow
  const overflow = Math.max(0, availableBeforeUse - tankCapacity)
  const waterAvailable = Math.min(tankCapacity, availableBeforeUse)
  const acceptedInflow = Math.max(0, waterAvailable - startingStorage)
  const rainwaterUsed = Math.min(waterAvailable, remainingDemand)
  const endingStorage = clampRange(waterAvailable - rainwaterUsed, 0, tankCapacity)

  return {
    startingStorageLitres: startingStorage,
    availableBeforeUseLitres: availableBeforeUse,
    overflowLitres: overflow,
    waterAvailableLitres: waterAvailable,
    acceptedInflowLitres: acceptedInflow,
    rainwaterUsedLitres: rainwaterUsed,
    endingStorageLitres: endingStorage,
  }
}

export interface GreywaterStepInput {
  totalDemandLitres: number
  nonPotableDemandLitres: number
  greywaterGenerationShare: number
  greywaterRecoveryEfficiency: number
  treatmentCapacityLPerDay: number
  daysInPeriod: number
}

export interface GreywaterStepResult {
  potentialGreywaterLitres: number
  recoverableGreywaterLitres: number
  treatmentCapacityPeriodLitres: number
  greywaterReusedLitres: number
}

/**
 * Formula 4 - Greywater recovery and reuse subject to demand and treatment capacity.
 */
export function calculateGreywaterReuse(
  input: GreywaterStepInput,
): GreywaterStepResult {
  const totalDemand = sanitizeNonNegative(input.totalDemandLitres)
  const nonPotableDemand = sanitizeNonNegative(input.nonPotableDemandLitres)
  const generationShare = clampRatio(input.greywaterGenerationShare)
  const recoveryEfficiency = clampRatio(input.greywaterRecoveryEfficiency)
  const treatmentCapacityPerDay = sanitizeNonNegative(input.treatmentCapacityLPerDay)
  const days = sanitizeNonNegative(input.daysInPeriod)

  const potentialGreywater = totalDemand * generationShare
  const recoverableGreywater = potentialGreywater * recoveryEfficiency
  const treatmentCapacityPeriod = treatmentCapacityPerDay * days

  const greywaterReused = Math.min(
    nonPotableDemand,
    recoverableGreywater,
    treatmentCapacityPeriod,
  )

  return {
    potentialGreywaterLitres: potentialGreywater,
    recoverableGreywaterLitres: recoverableGreywater,
    treatmentCapacityPeriodLitres: treatmentCapacityPeriod,
    greywaterReusedLitres: greywaterReused,
  }
}

export function safePercentage(numerator: number, denominator: number): number {
  const num = sanitizeNonNegative(numerator)
  const den = sanitizeNonNegative(denominator)
  if (den <= 0) {
    return 0
  }
  return (num / den) * 100
}
