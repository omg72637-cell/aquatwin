import type {
  Building,
  SinglePeriodCalculatorInput,
  ValidationIssue,
  WaterConfiguration,
} from '../types/aquatwin'

export function safeFinite(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback
}

export function sanitizeNonNegative(value: number): number {
  const num = safeFinite(value, 0)
  return num < 0 ? 0 : num
}

export function clampRatio(value: number): number {
  const num = safeFinite(value, 0)
  if (num < 0) return 0
  if (num > 1) return 1
  return num
}

export function clampRange(value: number, min: number, max: number): number {
  const num = safeFinite(value, min)
  if (num < min) return min
  if (num > max) return max
  return num
}

export function validateBuilding(building: Building): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (!Number.isFinite(building.roofAreaM2) || building.roofAreaM2 < 0) {
    issues.push({ field: 'roofAreaM2', message: 'Roof area cannot be negative.' })
  }
  if (
    !Number.isFinite(building.runoffCoefficient) ||
    building.runoffCoefficient < 0 ||
    building.runoffCoefficient > 1
  ) {
    issues.push({
      field: 'runoffCoefficient',
      message: 'Runoff coefficient must be between 0 and 1.',
    })
  }
  if (!Number.isFinite(building.occupants) || building.occupants < 0) {
    issues.push({ field: 'occupants', message: 'Occupants cannot be negative.' })
  }
  if (
    !Number.isFinite(building.litresPerPersonPerDay) ||
    building.litresPerPersonPerDay < 0
  ) {
    issues.push({
      field: 'litresPerPersonPerDay',
      message: 'Litres per person per day cannot be negative.',
    })
  }
  if (
    !Number.isFinite(building.occupancyFactor) ||
    building.occupancyFactor < 0 ||
    building.occupancyFactor > 1
  ) {
    issues.push({
      field: 'occupancyFactor',
      message: 'Occupancy factor must be between 0 and 1.',
    })
  }
  return issues
}

export function validateWaterConfiguration(
  config: WaterConfiguration,
): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (!Number.isFinite(config.tankCapacityLitres) || config.tankCapacityLitres < 0) {
    issues.push({
      field: 'tankCapacityLitres',
      message: 'Tank capacity cannot be negative.',
    })
  }
  if (
    !Number.isFinite(config.initialTankLevelLitres) ||
    config.initialTankLevelLitres < 0 ||
    config.initialTankLevelLitres > Math.max(0, config.tankCapacityLitres)
  ) {
    issues.push({
      field: 'initialTankLevelLitres',
      message: 'Initial tank level must be between 0 and tank capacity.',
    })
  }
  if (
    !Number.isFinite(config.nonPotableDemandShare) ||
    config.nonPotableDemandShare < 0 ||
    config.nonPotableDemandShare > 1
  ) {
    issues.push({
      field: 'nonPotableDemandShare',
      message: 'Non-potable demand share must be between 0 and 1.',
    })
  }
  if (
    !Number.isFinite(config.greywaterGenerationShare) ||
    config.greywaterGenerationShare < 0 ||
    config.greywaterGenerationShare > 1
  ) {
    issues.push({
      field: 'greywaterGenerationShare',
      message: 'Greywater generation share must be between 0 and 1.',
    })
  }
  if (
    !Number.isFinite(config.greywaterRecoveryEfficiency) ||
    config.greywaterRecoveryEfficiency < 0 ||
    config.greywaterRecoveryEfficiency > 1
  ) {
    issues.push({
      field: 'greywaterRecoveryEfficiency',
      message: 'Greywater recovery efficiency must be between 0 and 1.',
    })
  }
  if (
    !Number.isFinite(config.greywaterTreatmentCapacityLPerDay) ||
    config.greywaterTreatmentCapacityLPerDay < 0
  ) {
    issues.push({
      field: 'greywaterTreatmentCapacityLPerDay',
      message: 'Greywater treatment capacity cannot be negative.',
    })
  }
  return issues
}

export function validateCalculatorInput(
  input: SinglePeriodCalculatorInput,
): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (!Number.isFinite(input.rainfallMm) || input.rainfallMm < 0) {
    issues.push({ field: 'rainfallMm', message: 'Rainfall cannot be negative.' })
  }
  if (!Number.isFinite(input.roofAreaM2) || input.roofAreaM2 < 0) {
    issues.push({ field: 'roofAreaM2', message: 'Roof area cannot be negative.' })
  }
  if (
    !Number.isFinite(input.runoffCoefficient) ||
    input.runoffCoefficient < 0 ||
    input.runoffCoefficient > 1
  ) {
    issues.push({
      field: 'runoffCoefficient',
      message: 'Runoff coefficient must be between 0 and 1.',
    })
  }
  if (!Number.isFinite(input.tankCapacityLitres) || input.tankCapacityLitres < 0) {
    issues.push({
      field: 'tankCapacityLitres',
      message: 'Tank capacity cannot be negative.',
    })
  }
  if (
    !Number.isFinite(input.initialStorageLitres) ||
    input.initialStorageLitres < 0 ||
    input.initialStorageLitres > Math.max(0, input.tankCapacityLitres)
  ) {
    issues.push({
      field: 'initialStorageLitres',
      message: 'Initial storage must be between 0 and tank capacity.',
    })
  }
  if (!Number.isFinite(input.dailyDemandLitres) || input.dailyDemandLitres < 0) {
    issues.push({
      field: 'dailyDemandLitres',
      message: 'Daily demand cannot be negative.',
    })
  }
  if (!Number.isFinite(input.periodDays) || input.periodDays <= 0) {
    issues.push({
      field: 'periodDays',
      message: 'Period days must be greater than zero.',
    })
  }
  if (
    !Number.isFinite(input.nonPotableDemandShare) ||
    input.nonPotableDemandShare < 0 ||
    input.nonPotableDemandShare > 1
  ) {
    issues.push({
      field: 'nonPotableDemandShare',
      message: 'Non-potable demand share must be between 0 and 1.',
    })
  }
  return issues
}
