import { describe, expect, it } from 'vitest'
import {
  applyRecordCorrection,
  calculateRecordPoints,
  calculateResourceStability,
  deriveResourceControlSummary,
  determineWarningLevel,
  validateRecordCorrection,
} from '../src/features/aquatwin/calculations/resourceControlEngine'
import sampleRecordsJson from '../src/features/aquatwin/data/sampleConsumptionRecords.json'
import type { ConsumptionRecord } from '../src/features/aquatwin/types/aquatwin'

const sampleRecords = sampleRecordsJson as ConsumptionRecord[]

describe('Latveria Resource Control Engine', () => {
  it('correcting R-104 water record from 180 L to 90 L updates totals, progress, points, leaderboard, stability, sustainability, and warnings', () => {
    const before = deriveResourceControlSummary(sampleRecords)

    // Before correction: Water = 84 + 90 + 112 + 180 = 466 L / 420 L target (110.95% -> Warning)
    expect(before.water.totalActual).toBe(466)
    expect(before.water.totalTarget).toBe(420)
    expect(before.water.targetProgressPct).toBeCloseTo((466 / 420) * 100, 4)
    expect(before.water.warningLevel).toBe('Warning')
    expect(before.water.stability).toBeCloseTo((100 * 420) / 466, 4)
    expect(before.energy.totalActual).toBe(36)
    expect(before.energy.totalTarget).toBe(40)
    expect(before.energy.stability).toBe(100)
    expect(before.overallSustainabilityLevel).toBeCloseTo(
      (before.water.stability + before.energy.stability) / 2,
      4,
    )

    // R-104 starts behind R-101 (18 pts) and R-102 (10 pts) with (0 + 15)/2 = 7.5 pts (Rank 3)
    const r104Before = before.residents.find((r) => r.residentId === 'R-104')
    expect(r104Before?.challengePoints).toBe(7.5)
    expect(r104Before?.rank).toBe(3)
    expect(before.warnings.some((w) => w.id === 'sys-water-over-target')).toBe(true)
    expect(before.warnings.some((w) => w.recordId === 'REC-W-104')).toBe(true)

    // Correct REC-W-104 from 180 L to 90 L
    const corrected = applyRecordCorrection(
      sampleRecords,
      'REC-W-104',
      90,
      'Meter transcription error fixed',
      '2026-12-09T12:00:00.000Z',
    )
    const after = deriveResourceControlSummary(corrected)

    // After correction: Water = 466 - 90 = 376 L / 420 L target (89.52% -> Stable)
    expect(after.water.totalActual).toBe(376)
    expect(after.water.targetProgressPct).toBeCloseTo((376 / 420) * 100, 4)
    expect(after.water.warningLevel).toBe('Stable')
    expect(after.water.stability).toBe(100)
    expect(after.overallSustainabilityLevel).toBe(100)
    expect(after.correctedRecordCount).toBe(1)

    // R-104 points jump from (0+15)/2 = 7.5 to (25+15)/2 = 20 -> Rank #1
    const r104After = after.residents.find((r) => r.residentId === 'R-104')
    expect(r104After?.challengePoints).toBe(20)
    expect(r104After?.rank).toBe(1)
    expect(after.residents[0].residentId).toBe('R-104')

    // System water warning & REC-W-104 warning clear after correction
    expect(after.warnings.some((w) => w.id === 'sys-water-over-target')).toBe(false)
    expect(after.warnings.some((w) => w.recordId === 'REC-W-104')).toBe(false)
  })

  it('correcting an energy record updates energy consumption, stability, sustainability, and warnings', () => {
    const spiked = applyRecordCorrection(
      sampleRecords,
      'REC-E-101',
      25,
      'Audit spike verification',
      '2026-12-09T12:00:00.000Z',
    )
    const summary = deriveResourceControlSummary(spiked)

    // Energy = 25 + 9 + 10.5 + 8.5 = 53 kWh vs 40 kWh target (132.5% -> Critical)
    expect(summary.energy.totalActual).toBe(53)
    expect(summary.energy.targetProgressPct).toBeCloseTo(132.5, 4)
    expect(summary.energy.warningLevel).toBe('Critical')
    expect(summary.energy.stability).toBeCloseTo((100 * 40) / 53, 4)
    expect(summary.overallSustainabilityLevel).toBeCloseTo(
      (summary.water.stability + summary.energy.stability) / 2,
      4,
    )
    expect(summary.warnings.some((w) => w.id === 'sys-energy-over-target')).toBe(
      true,
    )
  })

  it('preserves originalValue and history across repeated corrections without double counting', () => {
    const firstPass = applyRecordCorrection(
      sampleRecords,
      'REC-W-104',
      90,
      'First correction',
      '2026-12-09T12:00:00.000Z',
    )
    const secondPass = applyRecordCorrection(
      firstPass,
      'REC-W-104',
      100,
      'Second refinement',
      '2026-12-09T12:05:00.000Z',
    )

    const rec = secondPass.find((r) => r.id === 'REC-W-104')!
    expect(rec.correctionStatus).toBe('CORRECTED')
    expect(rec.originalValue).toBe(180)
    expect(rec.previousValue).toBe(90)
    expect(rec.correctedValue).toBe(100)
    expect(rec.consumptionValue).toBe(100)
    expect(rec.correctionHistory).toHaveLength(2)
    expect(rec.correctionHistory[0].reason).toBe('Second refinement')
    expect(rec.correctionHistory[1].reason).toBe('First correction')

    // Total water reflects current 100 L (84 + 90 + 112 + 100 = 386 L), never double-counted
    const summary = deriveResourceControlSummary(secondPass)
    expect(summary.water.totalActual).toBe(386)
    expect(summary.correctedRecordCount).toBe(1)
  })

  it('uses deterministic resident ID tie-breaking on equal challenge points', () => {
    const tiedRecords: ConsumptionRecord[] = [
      { ...sampleRecords[0], id: 'W-B', residentId: 'R-200', residentName: 'Zed', consumptionValue: 80, targetConsumption: 100 },
      { ...sampleRecords[0], id: 'W-A', residentId: 'R-100', residentName: 'Amy', consumptionValue: 80, targetConsumption: 100 },
    ]
    const summary = deriveResourceControlSummary(tiedRecords)
    expect(summary.residents.map((r) => r.residentId)).toEqual(['R-100', 'R-200'])
  })

  it('handles zero targets, zero consumption, and invalid inputs safely without NaN or Infinity', () => {
    expect(calculateRecordPoints(50, 0)).toBe(0)
    expect(calculateRecordPoints(0, 0)).toBe(0)
    expect(calculateRecordPoints(-20, 100)).toBe(100)
    expect(calculateRecordPoints(Number.NaN, 100)).toBe(100)

    expect(calculateResourceStability(100, 0)).toBe(100)
    expect(calculateResourceStability(0, 0)).toBe(100)
    expect(calculateResourceStability(0, 50)).toBe(0)
    expect(calculateResourceStability(100, Number.NaN)).toBe(100)

    expect(determineWarningLevel(0, 0)).toBe('Stable')
    expect(determineWarningLevel(10, 0)).toBe('Critical')
    expect(determineWarningLevel(100, 100)).toBe('Stable')
    expect(determineWarningLevel(120, 100)).toBe('Warning')
    expect(determineWarningLevel(121, 100)).toBe('Critical')

    expect(validateRecordCorrection(-1, 'reason')).not.toBeNull()
    expect(validateRecordCorrection(Number.NaN, 'reason')).not.toBeNull()
    expect(validateRecordCorrection(90, '   ')).not.toBeNull()
    expect(() =>
      applyRecordCorrection(sampleRecords, 'REC-W-104', -10, 'Bad'),
    ).toThrow()
    expect(() =>
      applyRecordCorrection(sampleRecords, 'REC-W-104', 90, '   '),
    ).toThrow()
  })
})
