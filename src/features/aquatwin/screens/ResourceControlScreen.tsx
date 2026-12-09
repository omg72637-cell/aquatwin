import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Edit3,
  History,
  RotateCcw,
  ShieldAlert,
  Trophy,
  Zap,
  Droplets,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataBadge } from '../../../components/ui/DataBadge'
import { useAquaTwin } from '../../../hooks/useAquaTwin'
import { formatPercent, formatTimestamp } from '../../../lib/formatters'
import {
  calculateRecordPoints,
  determineWarningLevel,
} from '../calculations/resourceControlEngine'
import { RecordCorrectionModal } from '../components/RecordCorrectionModal'
import type {
  ConsumptionRecord,
  ResourceType,
  WarningLevel,
} from '../types/aquatwin'

const WARNING_BADGE_CLASSES: Record<WarningLevel, string> = {
  Stable: 'border-[#21B889]/45 bg-[#21B889]/15 text-[#21B889]',
  Warning: 'border-[#F2B95B]/50 bg-[#F2B95B]/15 text-[#F2B95B]',
  Critical: 'border-red-400/50 bg-red-500/15 text-red-300',
}

type RecordFilter = 'all' | ResourceType | 'corrected'

export function ResourceControlScreen() {
  const {
    consumptionRecords,
    resourceControlSummary,
    correctConsumptionRecord,
    resetDemoRecords,
  } = useAquaTwin()

  const [editingRecord, setEditingRecord] = useState<ConsumptionRecord | null>(
    null,
  )
  const [filter, setFilter] = useState<RecordFilter>('all')

  const filteredRecords = useMemo(() => {
    if (filter === 'water') {
      return consumptionRecords.filter((r) => r.resourceType === 'water')
    }
    if (filter === 'energy') {
      return consumptionRecords.filter((r) => r.resourceType === 'energy')
    }
    if (filter === 'corrected') {
      return consumptionRecords.filter(
        (r) => r.correctionStatus === 'CORRECTED',
      )
    }
    return consumptionRecords
  }, [consumptionRecords, filter])

  const allCorrectionHistory = useMemo(() => {
    return consumptionRecords
      .flatMap((rec) =>
        rec.correctionHistory.map((entry) => ({
          ...entry,
          recordId: rec.id,
          residentId: rec.residentId,
          residentName: rec.residentName,
          unit: rec.unit,
          resourceType: rec.resourceType,
        })),
      )
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      )
  }, [consumptionRecords])

  const { water, energy, overallSustainabilityLevel, residents, warnings } =
    resourceControlSummary

  return (
    <div className="space-y-6">
      {/* Command Centre Header */}
      <section className="relative overflow-hidden rounded-2xl border border-[#67BDE5]/35 bg-gradient-to-br from-[#17303B] via-[#101E2D] to-[#17303B] p-5 shadow-lg">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#67BDE5]/40 bg-[#67BDE5]/10 px-2 py-0.5 text-[11px] font-bold tracking-widest text-[#67BDE5] uppercase">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Sector Grid Telemetry
              </span>
              <DataBadge mode="SAMPLE DATA" label="SAMPLE RECORDS" />
              <DataBadge mode="SIMULATED" />
              <span
                data-testid="corrected-count-indicator"
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                  resourceControlSummary.correctedRecordCount > 0
                    ? 'border-[#21B889]/50 bg-[#21B889]/15 text-[#21B889]'
                    : 'border-[#203D46] bg-[#17303B] text-[#A2B5B6]'
                }`}
              >
                {resourceControlSummary.correctedRecordCount} CORRECTED{' '}
                {resourceControlSummary.correctedRecordCount === 1
                  ? 'RECORD'
                  : 'RECORDS'}
              </span>
            </div>

            <h2 className="font-display text-xl font-extrabold tracking-wide text-[#F5F8F7] uppercase sm:text-2xl">
              LATVERIA RESOURCE CONTROL SYSTEM
            </h2>
            <p className="max-w-3xl text-xs text-[#A2B5B6] sm:text-sm">
              Command-centre telemetry for illustrative resident water &amp; energy records. Correcting an anomalous reading updates totals, challenge points, leaderboard ranks, stability indices, and grid warnings immediately.
            </p>
          </div>

          <button
            type="button"
            onClick={resetDemoRecords}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#F2B95B]/45 bg-[#101E2D] px-3.5 py-2 text-xs font-semibold text-[#F2B95B] transition-colors hover:bg-[#203D46] lg:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Demo Data
          </button>
        </div>

        {/* Live connection indicator between corrections and recalculated telemetry */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#203D46] bg-[#101E2D]/80 px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[#F5F8F7]">
            <Activity className="h-4 w-4 text-[#21B889]" aria-hidden="true" />
            <span>
              <strong>Live Telemetry Link:</strong> All stability gauges, sustainability score, and leaderboard ranks derive directly from the{' '}
              <strong>{resourceControlSummary.totalRecordCount}</strong> current records (zero manual overrides or double counting).
            </span>
          </div>
          {resourceControlSummary.correctedRecordCount > 0 ? (
            <span className="font-semibold text-[#21B889]">
              Active corrections applied: {resourceControlSummary.correctedRecordCount}
            </span>
          ) : (
            <span className="font-semibold text-[#F2B95B]">
              Audit alert: Inspect flagged over-target records below
            </span>
          )}
        </div>
      </section>

      {/* Primary Command Stability Indicators */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Water Stability */}
        <article className="rounded-2xl border border-[#67BDE5]/35 bg-[#17303B] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#67BDE5] uppercase">
              <Droplets className="h-4 w-4" aria-hidden="true" />
              WATER STABILITY
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${WARNING_BADGE_CLASSES[water.warningLevel]}`}
            >
              {water.warningLevel}
            </span>
          </div>
          <p
            data-testid="water-stability-value"
            className="mt-3 font-display text-3xl font-extrabold text-[#F5F8F7]"
          >
            {formatPercent(water.stability)}
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#101E2D]">
            <div
              className="h-full rounded-full bg-[#67BDE5] transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, water.stability))}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#A2B5B6]">
            clamp(100 × {water.totalTarget.toFixed(0)} L / {water.totalActual.toFixed(0)} L, 0, 100)
          </p>
        </article>

        {/* Energy Stability */}
        <article className="rounded-2xl border border-[#21B889]/35 bg-[#17303B] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#21B889] uppercase">
              <Zap className="h-4 w-4" aria-hidden="true" />
              ENERGY STABILITY
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${WARNING_BADGE_CLASSES[energy.warningLevel]}`}
            >
              {energy.warningLevel}
            </span>
          </div>
          <p
            data-testid="energy-stability-value"
            className="mt-3 font-display text-3xl font-extrabold text-[#F5F8F7]"
          >
            {formatPercent(energy.stability)}
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#101E2D]">
            <div
              className="h-full rounded-full bg-[#21B889] transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, energy.stability))}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#A2B5B6]">
            clamp(100 × {energy.totalTarget.toFixed(1)} kWh / {energy.totalActual.toFixed(1)} kWh, 0, 100)
          </p>
        </article>

        {/* Overall Sustainability Level */}
        <article className="rounded-2xl border border-[#21B889]/50 bg-[#17303B] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wider text-[#F5F8F7] uppercase">
              OVERALL SUSTAINABILITY LEVEL
            </span>
            <DataBadge mode="SIMULATED" />
          </div>
          <p
            data-testid="overall-sustainability-value"
            className="mt-3 font-display text-3xl font-extrabold text-[#21B889]"
          >
            {formatPercent(overallSustainabilityLevel)}
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#101E2D]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#67BDE5] to-[#21B889] transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(0, overallSustainabilityLevel))}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-[#A2B5B6]">
            Mean of Water ({formatPercent(water.stability)}) and Energy ({formatPercent(energy.stability)}) stability
          </p>
        </article>
      </div>

      {/* Consumption vs Target + System Warnings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[#F5F8F7]">
              Consumption vs Target Telemetry
            </h3>
            <span className="text-[11px] text-[#A2B5B6]">
              ≤100% Stable · 100–120% Warning · &gt;120% Critical
            </span>
          </div>

          {/* Water vs Target */}
          <div className="rounded-xl border border-[#203D46] bg-[#101E2D]/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#67BDE5]">
                Water Consumption vs Target
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase ${WARNING_BADGE_CLASSES[water.warningLevel]}`}
              >
                {formatPercent(water.targetProgressPct)} of target · {water.warningLevel}
              </span>
            </div>
            <p
              data-testid="water-total-vs-target"
              className="mt-2 font-display text-xl font-bold text-[#F5F8F7]"
            >
              {water.totalActual.toFixed(0)} L{' '}
              <span className="text-sm font-normal text-[#A2B5B6]">
                / {water.totalTarget.toFixed(0)} L target
              </span>
            </p>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#203D46]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  water.warningLevel === 'Critical'
                    ? 'bg-red-400'
                    : water.warningLevel === 'Warning'
                      ? 'bg-[#F2B95B]'
                      : 'bg-[#67BDE5]'
                }`}
                style={{
                  width: `${Math.min(100, Math.max(0, water.targetProgressPct))}%`,
                }}
              />
            </div>
          </div>

          {/* Energy vs Target */}
          <div className="rounded-xl border border-[#203D46] bg-[#101E2D]/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#21B889]">
                Energy Consumption vs Target
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase ${WARNING_BADGE_CLASSES[energy.warningLevel]}`}
              >
                {formatPercent(energy.targetProgressPct)} of target · {energy.warningLevel}
              </span>
            </div>
            <p
              data-testid="energy-total-vs-target"
              className="mt-2 font-display text-xl font-bold text-[#F5F8F7]"
            >
              {energy.totalActual.toFixed(1)} kWh{' '}
              <span className="text-sm font-normal text-[#A2B5B6]">
                / {energy.totalTarget.toFixed(1)} kWh target
              </span>
            </p>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#203D46]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  energy.warningLevel === 'Critical'
                    ? 'bg-red-400'
                    : energy.warningLevel === 'Warning'
                      ? 'bg-[#F2B95B]'
                      : 'bg-[#21B889]'
                }`}
                style={{
                  width: `${Math.min(100, Math.max(0, energy.targetProgressPct))}%`,
                }}
              />
            </div>
          </div>
        </section>

        {/* System & Record Warnings */}
        <section className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#F5F8F7]">
              <AlertTriangle
                className="h-4 w-4 text-[#F2B95B]"
                aria-hidden="true"
              />
              Over-Target Warnings ({warnings.length})
            </h3>
            <DataBadge mode="SIMULATED" label="THRESHOLD MONITOR" />
          </div>

          <div className="mt-3 space-y-2.5">
            {warnings.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-[#21B889]/40 bg-[#21B889]/10 p-3.5 text-sm text-[#21B889]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                All resource grids and consumption records are within target (Stable).
              </div>
            ) : (
              warnings.map((w) => (
                <div
                  key={w.id}
                  className={`rounded-xl border p-3 text-xs ${
                    w.level === 'Critical'
                      ? 'border-red-400/45 bg-red-500/10 text-red-200'
                      : 'border-[#F2B95B]/45 bg-[#F2B95B]/10 text-[#F5F8F7]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{w.title}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${WARNING_BADGE_CLASSES[w.level]}`}
                    >
                      {w.level}
                    </span>
                  </div>
                  <p className="mt-1 text-[#A2B5B6]">{w.detail}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Resident Challenge Leaderboard */}
      <section className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#F5F8F7]">
              <Trophy className="h-4 w-4 text-[#F2B95B]" aria-hidden="true" />
              Resident Challenge Leaderboard
            </h3>
            <p className="text-xs text-[#A2B5B6]">
              Ranked descending by average record points · Tie-breaker: Resident ID ascending
            </p>
          </div>
          <DataBadge mode="SIMULATED" label="DERIVED RANKING" />
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#203D46] text-[#A2B5B6]">
                <th className="py-2 pr-3 font-semibold">Rank</th>
                <th className="py-2 pr-3 font-semibold">Resident</th>
                <th className="py-2 pr-3 font-semibold">Water (Actual / Target)</th>
                <th className="py-2 pr-3 font-semibold">Energy (Actual / Target)</th>
                <th className="py-2 pr-3 font-semibold">Audit Status</th>
                <th className="py-2 text-right font-semibold">Challenge Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#203D46]/70">
              {residents.map((res) => (
                <tr
                  key={res.residentId}
                  data-testid={`leaderboard-row-${res.residentId}`}
                  className={res.rank === 1 ? 'bg-[#21B889]/10' : ''}
                >
                  <td className="py-2.5 pr-3 font-display font-bold text-[#F2B95B]">
                    #{res.rank}
                  </td>
                  <td className="py-2.5 pr-3 font-semibold text-[#F5F8F7]">
                    {res.residentId} · {res.residentName}
                  </td>
                  <td className="py-2.5 pr-3 text-[#67BDE5]">
                    {res.waterActualLitres} L / {res.waterTargetLitres} L
                  </td>
                  <td className="py-2.5 pr-3 text-[#21B889]">
                    {res.energyActualKwh} kWh / {res.energyTargetKwh} kWh
                  </td>
                  <td className="py-2.5 pr-3">
                    {res.correctedCount > 0 ? (
                      <span className="inline-flex items-center rounded-full border border-[#21B889]/45 bg-[#21B889]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#21B889] uppercase">
                        CORRECTED ({res.correctedCount})
                      </span>
                    ) : (
                      <span className="text-xs text-[#A2B5B6]">Original</span>
                    )}
                  </td>
                  <td className="py-2.5 text-right font-display font-bold text-[#F5F8F7]">
                    {res.challengePoints.toFixed(1)} pts
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Consumption Records Table */}
      <section className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-base font-bold text-[#F5F8F7]">
              Consumption Records
            </h3>
            <p className="text-xs text-[#A2B5B6]">
              Inspect illustrative readings and click Edit / Correct to fix metering or entry errors.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All Records'],
                ['water', 'Water (L)'],
                ['energy', 'Energy (kWh)'],
                ['corrected', 'Corrected'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === key
                    ? 'border-[#67BDE5] bg-[#67BDE5]/15 text-[#67BDE5]'
                    : 'border-[#203D46] bg-[#101E2D] text-[#A2B5B6] hover:text-[#F5F8F7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#203D46] text-[#A2B5B6]">
                <th className="py-2 pr-3 font-semibold">Record ID</th>
                <th className="py-2 pr-3 font-semibold">Resident</th>
                <th className="py-2 pr-3 font-semibold">Resource</th>
                <th className="py-2 pr-3 font-semibold">Recorded Consumption</th>
                <th className="py-2 pr-3 font-semibold">Target</th>
                <th className="py-2 pr-3 font-semibold">Points</th>
                <th className="py-2 pr-3 font-semibold">Status</th>
                <th className="py-2 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#203D46]/70">
              {filteredRecords.map((record) => {
                const pts = calculateRecordPoints(
                  record.consumptionValue,
                  record.targetConsumption,
                )
                const warn = determineWarningLevel(
                  record.consumptionValue,
                  record.targetConsumption,
                )
                return (
                  <tr
                    key={record.id}
                    data-testid={`record-row-${record.id}`}
                    className={
                      warn === 'Critical'
                        ? 'bg-red-500/5'
                        : record.correctionStatus === 'CORRECTED'
                          ? 'bg-[#21B889]/5'
                          : ''
                    }
                  >
                    <td className="py-3 pr-3 font-mono text-xs font-semibold text-[#F5F8F7]">
                      {record.id}
                      <div className="text-[10px] font-normal text-[#A2B5B6]">
                        {record.periodLabel}
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[#F5F8F7]">
                        {record.residentId}
                      </div>
                      <div className="text-xs text-[#A2B5B6]">
                        {record.residentName}
                      </div>
                    </td>
                    <td className="py-3 pr-3 capitalize text-[#F5F8F7]">
                      {record.resourceType}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[#F5F8F7]">
                        {record.consumptionValue} {record.unit}
                      </div>
                      {record.correctionStatus === 'CORRECTED' && (
                        <div className="text-[11px] text-[#A2B5B6]">
                          Original: {record.originalValue} {record.unit} → Corrected:{' '}
                          {record.correctedValue} {record.unit}
                        </div>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-[#A2B5B6]">
                      {record.targetConsumption} {record.unit}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-[#21B889]">
                      {pts} pts
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {record.correctionStatus === 'CORRECTED' ? (
                          <span className="inline-flex items-center rounded-full border border-[#21B889]/50 bg-[#21B889]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#21B889] uppercase">
                            CORRECTED
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-[#203D46] bg-[#101E2D] px-2.5 py-0.5 text-[11px] font-semibold text-[#A2B5B6] uppercase">
                            ORIGINAL
                          </span>
                        )}
                        {warn !== 'Stable' && (
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${WARNING_BADGE_CLASSES[warn]}`}
                          >
                            {warn}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditingRecord(record)}
                        aria-label={`Edit/Correct ${record.id}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#67BDE5]/45 bg-[#101E2D] px-3 py-1.5 text-xs font-semibold text-[#67BDE5] transition-colors hover:bg-[#203D46]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit / Correct
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Correction History + Formula Documentation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-7">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#F5F8F7]">
            <History className="h-4 w-4 text-[#67BDE5]" aria-hidden="true" />
            Correction History ({allCorrectionHistory.length})
          </h3>

          {allCorrectionHistory.length === 0 ? (
            <p className="mt-3 rounded-xl border border-[#203D46] bg-[#101E2D]/60 p-3.5 text-xs text-[#A2B5B6]">
              No record corrections have been saved yet. Edit any consumption record above to record an audit trail entry.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {allCorrectionHistory.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-[#203D46] bg-[#101E2D]/70 p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#F5F8F7]">
                      {entry.recordId} · {entry.residentId} ({entry.residentName})
                    </span>
                    <span className="text-[#A2B5B6]">
                      {formatTimestamp(entry.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-[#21B889]">
                    {entry.previousValue} {entry.unit} → {entry.correctedValue}{' '}
                    {entry.unit}
                  </p>
                  <p className="mt-0.5 text-[#A2B5B6]">
                    Reason: {entry.reason}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-[#F5F8F7]">
            Control System Rules &amp; Formulas
          </h3>
          <div className="mt-3 space-y-2.5 text-xs text-[#A2B5B6]">
            <div className="rounded-xl bg-[#101E2D]/70 p-3 font-mono text-[11px] text-[#F5F8F7]">
              recordPoints = clamp(round(100 × (target − actual) / target), 0, 100)
            </div>
            <div className="rounded-xl bg-[#101E2D]/70 p-3 font-mono text-[11px] text-[#F5F8F7]">
              resourceStability = clamp(100 × targetTotal / actualTotal, 0, 100)
            </div>
            <div className="rounded-xl bg-[#101E2D]/70 p-3 font-mono text-[11px] text-[#F5F8F7]">
              overallSustainability = (waterStability + energyStability) / 2
            </div>
            <p>
              <strong>Thresholds:</strong> ≤100% of target = <em>Stable</em>; &gt;100% to 120% = <em>Warning</em>; &gt;120% = <em>Critical</em>. Zero targets and zero consumption are guarded against division by zero.
            </p>
          </div>
        </section>
      </div>

      {/* Accessible Correction Modal */}
      <RecordCorrectionModal
        record={editingRecord}
        onClose={() => setEditingRecord(null)}
        onSave={correctConsumptionRecord}
      />
    </div>
  )
}
