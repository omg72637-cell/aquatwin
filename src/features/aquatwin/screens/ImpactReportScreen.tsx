import { Download, Printer } from 'lucide-react'
import { DataBadge } from '../../../components/ui/DataBadge'
import { KpiCard } from '../../../components/ui/KpiCard'
import { useAquaTwin } from '../../../hooks/useAquaTwin'
import { buildImpactReportCsv, triggerCsvDownload } from '../../../lib/csvExport'
import {
  formatAreaM2,
  formatLitresExact,
  formatMm,
  formatPercent,
  formatVolume,
} from '../../../lib/formatters'

export function ImpactReportScreen() {
  const {
    campus,
    campusDataMode,
    waterConfig,
    scenarios,
    activeScenario,
    rainfallProfile,
  } = useAquaTwin()

  const combinedScenario =
    scenarios.find((s) => s.scenarioId === 'combined') ?? activeScenario

  const handleExportCsv = () => {
    const csv = buildImpactReportCsv(campus, waterConfig, scenarios)
    const slug = campus.id.replace(/[^a-z0-9-_]/gi, '_').toLowerCase()
    triggerCsvDownload(`aquatwin-impact-report-${slug}.csv`, csv)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-6">
      {/* Header + Actions */}
      <div className="print-card flex flex-col justify-between gap-4 rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-bold sm:text-2xl">
              Modelled Impact Report
            </h2>
            <DataBadge mode={campusDataMode} />
            <DataBadge mode="SIMULATED" />
          </div>
          <p className="print-muted text-xs text-[#A2B5B6] sm:text-sm">
            {campus.name} · {campus.locationName} · Highlighted intervention:{' '}
            <strong>{combinedScenario.scenarioName}</strong>
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#21B889] px-3.5 py-2 text-xs font-semibold text-[#101E2D] transition-opacity hover:opacity-90 sm:text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#67BDE5]/40 bg-[#101E2D] px-3.5 py-2 text-xs font-semibold text-[#67BDE5] transition-colors hover:bg-[#203D46] sm:text-sm"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print Report
          </button>
        </div>
      </div>

      {/* Explicit Planning Disclaimer */}
      <div className="print-card rounded-2xl border border-[#F2B95B]/45 bg-[#F2B95B]/10 p-4 text-xs leading-relaxed text-[#F5F8F7] sm:text-sm">
        <strong className="text-[#F2B95B]">Assumption-Based Planning Estimate:</strong>{' '}
        AquaTwin is a browser-based decision-support prototype, not a real meter, measured campus audit, or certified engineering plan. Gross roof runoff and unused tank storage are never counted as freshwater saved—only rainwater and treated greywater actually dispatched to non-potable demand count toward freshwater offset.
      </div>

      {/* Summary KPIs for Combined Intervention */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          title="Annual Gross Runoff"
          value={formatVolume(combinedScenario.annualGrossRunoffLitres)}
          unit="/ yr"
          subtitle={`Collected into tank: ${formatVolume(combinedScenario.annualCollectedLitres)}/yr`}
          sourceMode={campusDataMode}
          accent="blue"
        />
        <KpiCard
          title="Rainwater Actually Used"
          value={formatVolume(combinedScenario.annualRainwaterUsedLitres)}
          unit="/ yr"
          subtitle={`Annual tank overflow: ${formatVolume(combinedScenario.annualOverflowLitres)}/yr`}
          sourceMode="SIMULATED"
          accent="blue"
        />
        <KpiCard
          title="Greywater Reused"
          value={formatVolume(combinedScenario.annualGreywaterReusedLitres)}
          unit="/ yr"
          subtitle="Dispatched before rainwater"
          sourceMode="SIMULATED"
          accent="green"
        />
        <KpiCard
          title="Modelled Freshwater Offset"
          value={formatVolume(combinedScenario.annualFreshwaterOffsetLitres)}
          unit="/ yr"
          subtitle={`Overall demand reduction: ${formatPercent(combinedScenario.freshwaterReductionPct)}`}
          sourceMode="SIMULATED"
          accent="green"
        />
        <KpiCard
          title="Non-Potable Coverage"
          value={formatPercent(combinedScenario.nonPotableCoveragePct)}
          unit="of non-potable"
          subtitle={`Target demand: ${formatVolume(combinedScenario.annualNonPotableDemandLitres)}/yr`}
          sourceMode="SIMULATED"
          accent="green"
        />
        <KpiCard
          title="Remaining Freshwater Needed"
          value={formatVolume(combinedScenario.annualFreshwaterDemandLitres)}
          unit="/ yr"
          subtitle={`Total demand: ${formatVolume(combinedScenario.annualTotalDemandLitres)}/yr`}
          sourceMode="SIMULATED"
          accent="warning"
        />
      </div>

      {/* Scenario Comparison Table */}
      <section className="print-card rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5">
        <h3 className="font-display text-base font-bold">
          Scenario Comparison Summary (Annual)
        </h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="print-muted border-b border-[#203D46] text-[#A2B5B6]">
                <th className="py-2 pr-3 font-semibold">Scenario</th>
                <th className="py-2 pr-3 font-semibold">Collected</th>
                <th className="py-2 pr-3 font-semibold">Rain Used</th>
                <th className="py-2 pr-3 font-semibold">Greywater</th>
                <th className="py-2 pr-3 font-semibold">Offset</th>
                <th className="py-2 pr-3 font-semibold">Freshwater Req.</th>
                <th className="py-2 pr-3 font-semibold">Overflow</th>
                <th className="py-2 font-semibold">Coverage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#203D46]/70">
              {scenarios.map((s) => (
                <tr key={s.scenarioId}>
                  <td className="py-2.5 pr-3 font-semibold">{s.scenarioName}</td>
                  <td className="py-2.5 pr-3">{formatVolume(s.annualCollectedLitres)}</td>
                  <td className="py-2.5 pr-3">{formatVolume(s.annualRainwaterUsedLitres)}</td>
                  <td className="py-2.5 pr-3">{formatVolume(s.annualGreywaterReusedLitres)}</td>
                  <td className="py-2.5 pr-3 font-semibold text-[#21B889]">
                    {formatVolume(s.annualFreshwaterOffsetLitres)}
                  </td>
                  <td className="py-2.5 pr-3">{formatVolume(s.annualFreshwaterDemandLitres)}</td>
                  <td className="py-2.5 pr-3">{formatVolume(s.annualOverflowLitres)}</td>
                  <td className="py-2.5 font-semibold">{formatPercent(s.nonPotableCoveragePct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Assumptions & Building Inputs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="print-card rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-5">
          <h3 className="font-display text-base font-bold">
            System Parameters &amp; Assumptions
          </h3>
          <dl className="mt-3 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between border-b border-[#203D46] py-1.5">
              <dt className="print-muted text-[#A2B5B6]">Shared Tank Capacity</dt>
              <dd className="font-semibold">{formatLitresExact(waterConfig.tankCapacityLitres)}</dd>
            </div>
            <div className="flex justify-between border-b border-[#203D46] py-1.5">
              <dt className="print-muted text-[#A2B5B6]">Initial Tank Level</dt>
              <dd className="font-semibold">{formatLitresExact(waterConfig.initialTankLevelLitres)}</dd>
            </div>
            <div className="flex justify-between border-b border-[#203D46] py-1.5">
              <dt className="print-muted text-[#A2B5B6]">Non-Potable Demand Share</dt>
              <dd className="font-semibold">{formatPercent(waterConfig.nonPotableDemandShare * 100)}</dd>
            </div>
            <div className="flex justify-between border-b border-[#203D46] py-1.5">
              <dt className="print-muted text-[#A2B5B6]">Greywater Generation Share</dt>
              <dd className="font-semibold">{formatPercent(waterConfig.greywaterGenerationShare * 100)}</dd>
            </div>
            <div className="flex justify-between border-b border-[#203D46] py-1.5">
              <dt className="print-muted text-[#A2B5B6]">Greywater Recovery Efficiency</dt>
              <dd className="font-semibold">{formatPercent(waterConfig.greywaterRecoveryEfficiency * 100)}</dd>
            </div>
            <div className="flex justify-between border-b border-[#203D46] py-1.5">
              <dt className="print-muted text-[#A2B5B6]">Treatment Capacity</dt>
              <dd className="font-semibold">{formatLitresExact(waterConfig.greywaterTreatmentCapacityLPerDay)}/day</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="print-muted text-[#A2B5B6]">Combined Dispatch Rule</dt>
              <dd className="font-semibold">Greywater first, then Rainwater</dd>
            </div>
          </dl>
        </section>

        <section className="print-card rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-7">
          <h3 className="font-display text-base font-bold">
            Building Catchment &amp; Demand Assumptions
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="print-muted border-b border-[#203D46] text-[#A2B5B6]">
                  <th className="py-2 pr-3 font-semibold">Building</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 pr-3 font-semibold">Roof Area</th>
                  <th className="py-2 pr-3 font-semibold">Coeff.</th>
                  <th className="py-2 pr-3 font-semibold">Occupants</th>
                  <th className="py-2 font-semibold">L/p/day</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#203D46]/70">
                {campus.buildings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2 pr-3 font-medium">{b.name}</td>
                    <td className="py-2 pr-3">{b.included ? 'Active' : 'Excluded'}</td>
                    <td className="py-2 pr-3">{formatAreaM2(b.roofAreaM2)}</td>
                    <td className="py-2 pr-3">{b.runoffCoefficient.toFixed(2)}</td>
                    <td className="py-2 pr-3">{b.occupants}</td>
                    <td className="py-2">{b.litresPerPersonPerDay}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Rainfall Profile & Sources */}
      <section className="print-card rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold">
            Illustrative 12-Month Rainfall Profile &amp; Data Sources
          </h3>
          <DataBadge mode="SAMPLE DATA" />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {rainfallProfile.map((m) => (
            <div
              key={m.month}
              className="rounded-xl border border-[#203D46] bg-[#101E2D]/60 p-2 text-center text-xs"
            >
              <p className="print-muted font-semibold text-[#A2B5B6]">{m.month}</p>
              <p className="mt-0.5 font-bold">{formatMm(m.rainfallMm)}</p>
            </div>
          ))}
        </div>

        <ul className="print-muted mt-4 list-disc space-y-1 pl-5 text-xs text-[#A2B5B6]">
          <li>
            <strong>Short-range forecast (live/cached/fallback):</strong> Open-Meteo Forecast API (open-meteo.com/en/docs) for {campus.locationName} ({campus.latitude}, {campus.longitude}), strictly separated from annual scenario rainfall.
          </li>
          <li>
            <strong>Rainwater harvesting model reference:</strong> Simplified monthly aggregate water-balance equations informed by FEMP rainwater harvesting principles (energy.gov).
          </li>
          <li>
            <strong>Water scarcity context:</strong> UNESCO World Water Development Report 2024 (unesco.org) for domain framing; not a runtime dependency.
          </li>
        </ul>
      </section>
    </div>
  )
}
