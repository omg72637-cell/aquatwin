import type {
  ConsumptionRecord,
  ConsumptionUnit,
  CorrectionHistoryEntry,
  ResidentChallengeEntry,
  ResourceAggregateMetrics,
  ResourceControlSummary,
  ResourceType,
  ResourceWarningItem,
  WarningLevel,
} from '../types/aquatwin'
import { clampRange, sanitizeNonNegative } from './validation'

/**
 * Scoring rule:
 * recordPoints = clamp(round(100 * (target - actual) / target), 0, 100)
 * Zero or negative target safely returns 0.
 */
export function calculateRecordPoints(actual: number, target: number): number {
  if (!Number.isFinite(target) || target <= 0) {
    return 0
  }
  const safeActual = sanitizeNonNegative(actual)
  const raw = Math.round((100 * (target - safeActual)) / target)
  return clampRange(raw, 0, 100)
}

/**
 * Resource stability rule:
 * resourceStability = clamp(100 * targetTotal / actualTotal, 0, 100)
 * Safe guards for zero target or zero consumption.
 */
export function calculateResourceStability(
  targetTotal: number,
  actualTotal: number,
): number {
  const safeTarget = sanitizeNonNegative(targetTotal)
  const safeActual = sanitizeNonNegative(actualTotal)

  if (safeActual <= 0) {
    return 100
  }
  if (safeTarget <= 0) {
    return 0
  }
  return clampRange((100 * safeTarget) / safeActual, 0, 100)
}

/**
 * Warning thresholds:
 * - <= 100% of target: Stable
 * - > 100% and <= 120% of target: Warning
 * - > 120% of target: Critical
 */
export function determineWarningLevel(
  actualTotal: number,
  targetTotal: number,
): WarningLevel {
  const safeActual = sanitizeNonNegative(actualTotal)
  const safeTarget = sanitizeNonNegative(targetTotal)

  if (safeTarget <= 0) {
    return safeActual <= 0 ? 'Stable' : 'Critical'
  }

  const ratioPct = (safeActual / safeTarget) * 100
  if (ratioPct <= 100) {
    return 'Stable'
  }
  if (ratioPct <= 120) {
    return 'Warning'
  }
  return 'Critical'
}

export function calculateTargetProgressPct(
  actualTotal: number,
  targetTotal: number,
): number {
  const safeActual = sanitizeNonNegative(actualTotal)
  const safeTarget = sanitizeNonNegative(targetTotal)
  if (safeTarget <= 0) {
    return 0
  }
  return (safeActual / safeTarget) * 100
}

export function aggregateResourceMetrics(
  records: readonly ConsumptionRecord[],
  resourceType: ResourceType,
  unit: ConsumptionUnit,
): ResourceAggregateMetrics {
  const filtered = records.filter((r) => r.resourceType === resourceType)
  let totalActual = 0
  let totalTarget = 0

  for (const rec of filtered) {
    totalActual += sanitizeNonNegative(rec.consumptionValue)
    totalTarget += sanitizeNonNegative(rec.targetConsumption)
  }

  return {
    resourceType,
    unit,
    recordCount: filtered.length,
    totalActual,
    totalTarget,
    targetProgressPct: calculateTargetProgressPct(totalActual, totalTarget),
    stability: calculateResourceStability(totalTarget, totalActual),
    warningLevel: determineWarningLevel(totalActual, totalTarget),
  }
}

export function validateRecordCorrection(
  correctedValue: number,
  reason: string,
): string | null {
  if (!Number.isFinite(correctedValue) || correctedValue < 0) {
    return 'Corrected consumption must be a non-negative number.'
  }
  if (reason.trim().length === 0) {
    return 'A correction reason is required.'
  }
  return null
}

/**
 * Pure immutable record correction.
 * Preserves originalValue, stores previousValue/correctedValue, appends correctionHistory,
 * and updates consumptionValue in place so derived totals never double-count.
 */
export function applyRecordCorrection(
  records: readonly ConsumptionRecord[],
  recordId: string,
  correctedValue: number,
  reason: string,
  timestampIso: string = new Date().toISOString(),
): ConsumptionRecord[] {
  const validationError = validateRecordCorrection(correctedValue, reason)
  if (validationError) {
    throw new Error(validationError)
  }

  const safeCorrected = sanitizeNonNegative(correctedValue)
  const cleanReason = reason.trim()

  return records.map((record) => {
    if (record.id !== recordId) {
      return record
    }

    const previousValue = sanitizeNonNegative(record.consumptionValue)
    const originalValue =
      record.correctionStatus === 'CORRECTED'
        ? sanitizeNonNegative(record.originalValue)
        : previousValue

    const historyEntry: CorrectionHistoryEntry = {
      id: `${record.id}-corr-${record.correctionHistory.length + 1}`,
      timestamp: timestampIso,
      previousValue,
      correctedValue: safeCorrected,
      reason: cleanReason,
    }

    return {
      ...record,
      consumptionValue: safeCorrected,
      correctionStatus: 'CORRECTED',
      originalValue,
      previousValue,
      correctedValue: safeCorrected,
      correctionReason: cleanReason,
      correctionHistory: [historyEntry, ...record.correctionHistory],
    }
  })
}

export function buildResidentLeaderboard(
  records: readonly ConsumptionRecord[],
): ResidentChallengeEntry[] {
  const grouped = new Map<
    string,
    {
      residentId: string
      residentName: string
      pointsSum: number
      recordCount: number
      correctedCount: number
      waterActualLitres: number
      waterTargetLitres: number
      energyActualKwh: number
      energyTargetKwh: number
    }
  >()

  for (const record of records) {
    const existing = grouped.get(record.residentId) ?? {
      residentId: record.residentId,
      residentName: record.residentName,
      pointsSum: 0,
      recordCount: 0,
      correctedCount: 0,
      waterActualLitres: 0,
      waterTargetLitres: 0,
      energyActualKwh: 0,
      energyTargetKwh: 0,
    }

    const pts = calculateRecordPoints(
      record.consumptionValue,
      record.targetConsumption,
    )
    existing.pointsSum += pts
    existing.recordCount += 1
    if (record.correctionStatus === 'CORRECTED') {
      existing.correctedCount += 1
    }

    const actual = sanitizeNonNegative(record.consumptionValue)
    const target = sanitizeNonNegative(record.targetConsumption)
    if (record.resourceType === 'water') {
      existing.waterActualLitres += actual
      existing.waterTargetLitres += target
    } else {
      existing.energyActualKwh += actual
      existing.energyTargetKwh += target
    }

    grouped.set(record.residentId, existing)
  }

  const entries: ResidentChallengeEntry[] = Array.from(grouped.values()).map(
    (item) => ({
      residentId: item.residentId,
      residentName: item.residentName,
      recordCount: item.recordCount,
      correctedCount: item.correctedCount,
      challengePoints:
        item.recordCount > 0 ? item.pointsSum / item.recordCount : 0,
      rank: 0,
      waterActualLitres: item.waterActualLitres,
      waterTargetLitres: item.waterTargetLitres,
      energyActualKwh: item.energyActualKwh,
      energyTargetKwh: item.energyTargetKwh,
    }),
  )

  entries.sort((a, b) => {
    const diff = b.challengePoints - a.challengePoints
    if (Math.abs(diff) > 1e-9) {
      return diff
    }
    return a.residentId.localeCompare(b.residentId)
  })

  return entries.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }))
}

export function buildResourceWarnings(
  water: ResourceAggregateMetrics,
  energy: ResourceAggregateMetrics,
  records: readonly ConsumptionRecord[],
): ResourceWarningItem[] {
  const warnings: ResourceWarningItem[] = []

  if (water.warningLevel !== 'Stable') {
    warnings.push({
      id: 'sys-water-over-target',
      scope: 'system',
      resourceType: 'water',
      level: water.warningLevel,
      title: `Water Grid ${water.warningLevel}`,
      detail: `Total water consumption (${water.totalActual.toFixed(0)} L) is at ${water.targetProgressPct.toFixed(1)}% of target (${water.totalTarget.toFixed(0)} L).`,
    })
  }

  if (energy.warningLevel !== 'Stable') {
    warnings.push({
      id: 'sys-energy-over-target',
      scope: 'system',
      resourceType: 'energy',
      level: energy.warningLevel,
      title: `Energy Grid ${energy.warningLevel}`,
      detail: `Total energy consumption (${energy.totalActual.toFixed(1)} kWh) is at ${energy.targetProgressPct.toFixed(1)}% of target (${energy.totalTarget.toFixed(1)} kWh).`,
    })
  }

  for (const record of records) {
    const level = determineWarningLevel(
      record.consumptionValue,
      record.targetConsumption,
    )
    if (level !== 'Stable') {
      const pct = calculateTargetProgressPct(
        record.consumptionValue,
        record.targetConsumption,
      )
      warnings.push({
        id: `rec-warn-${record.id}`,
        scope: 'record',
        resourceType: record.resourceType,
        level,
        title: `${record.residentId} (${record.id}) ${level}`,
        detail: `${record.residentName}: ${record.consumptionValue} ${record.unit} vs ${record.targetConsumption} ${record.unit} target (${pct.toFixed(1)}%).`,
        recordId: record.id,
        residentId: record.residentId,
      })
    }
  }

  return warnings
}

export function deriveResourceControlSummary(
  records: readonly ConsumptionRecord[],
): ResourceControlSummary {
  const water = aggregateResourceMetrics(records, 'water', 'L')
  const energy = aggregateResourceMetrics(records, 'energy', 'kWh')
  const overallSustainabilityLevel = (water.stability + energy.stability) / 2
  const correctedRecordCount = records.filter(
    (r) => r.correctionStatus === 'CORRECTED',
  ).length
  const residents = buildResidentLeaderboard(records)
  const warnings = buildResourceWarnings(water, energy, records)

  return {
    water,
    energy,
    overallSustainabilityLevel,
    correctedRecordCount,
    totalRecordCount: records.length,
    residents,
    warnings,
  }
}
