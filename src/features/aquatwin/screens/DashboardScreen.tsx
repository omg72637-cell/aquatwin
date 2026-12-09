import {
  ArrowRight,
  CloudRain,
  Droplets,
  Gauge,
  RefreshCw,
  Waves,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  AnnualRainfallChart,
  MonthlyDemandChart,
} from '../../../components/charts/RainfallDemandChart'
import { DataBadge } from '../../../components/ui/DataBadge'
import { KpiCard } from '../../../components/ui/KpiCard'
import { useAquaTwin } from '../../../hooks/useAquaTwin'
import {
  formatAreaM2,
  formatMm,
  formatPercent,
  formatTimestamp,
  formatVolume,
} from '../../../lib/formatters'
import { CampusSvg } from '../components/CampusSvg'
import type { ScenarioId } from '../types/aquatwin'

export function DashboardScreen() {
  const {
    campus,
    campusDataMode,
    selectedBuildingId,
    setSelectedBuildingId,
    activeScenarioId,
    setActiveScenarioId,
    scenarios,
    activeScenario,
    weatherState,
    refreshWeather,
  } = useAquaTwin()

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-bold text-[#F5F8F7] sm:text-2xl">
              Campus Water Overview
            </h2>
            <DataBadge mode={campusDataMode} />
            <DataBadge mode="SIMULATED" label="MODELLED OUTPUT" />
          </div>
          <p className="text-xs text-[#A2B5B6] sm:text-sm">
            {campus.name} · {campus.locationName} · Active model:{' '}
            <span className="font-semibold text-[#F5F8F7]">
              {activeScenario.scenarioName}
            </span>
            . All sample campus and annual rainfall values are illustrative, not measured readings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="dashboard-scenario" className="sr-only">
            Active dashboard scenario
          </label>
          <select
            id="dashboard-scenario"
            value={activeScenarioId}
            onChange={(e) => setActiveScenarioId(e.target.value as ScenarioId)}
            className="rounded-xl border border-[#203D46] bg-[#101E2D] px-3 py-2 text-xs font-semibold text-[#F5F8F7] focus:border-[#67BDE5] focus:outline-none sm:text-sm"
          >
            {scenarios.map((s) => (
              <option key={s.scenarioId} value={s.scenarioId}>
                {s.scenarioName}
              </option>
            ))}
          </select>

          <Link
            to="/campus"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#21B889] px-3.5 py-2 text-xs font-semibold text-[#101E2D] transition-opacity hover:opacity-90 sm:text-sm"
          >
            Explore Campus
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/scenarios"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#67BDE5]/40 bg-[#101E2D] px-3.5 py-2 text-xs font-semibold text-[#67BDE5] transition-colors hover:bg-[#203D46] sm:text-sm"
          >
            Open Scenario Lab
          </Link>
        </div>
      </div>

      {/* Four Core KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Gross Runoff Potential"
          value={formatVolume(activeScenario.annualGrossRunoffLitres)}
          unit="/ yr"
          subtitle={`${formatMm(activeScenario.annualRainfallMm)} across ${formatAreaM2(activeScenario.totalRoofAreaM2)}`}
          sourceMode={campusDataMode}
          accent="blue"
          icon={<CloudRain className="h-5 w-5" aria-hidden="true" />}
        />
        <KpiCard
          title="Freshwater Offset"
          value={formatVolume(activeScenario.annualFreshwaterOffsetLitres)}
          unit="/ yr"
          subtitle={`Rain ${formatVolume(activeScenario.annualRainwaterUsedLitres)} + Grey ${formatVolume(activeScenario.annualGreywaterReusedLitres)}`}
          sourceMode="SIMULATED"
          accent="green"
          icon={<Droplets className="h-5 w-5" aria-hidden="true" />}
        />
        <KpiCard
          title="Non-Potable Coverage"
          value={formatPercent(activeScenario.nonPotableCoveragePct)}
          unit="of non-potable"
          subtitle={`Non-potable demand: ${formatVolume(activeScenario.annualNonPotableDemandLitres)}/yr`}
          sourceMode="SIMULATED"
          accent="green"
          icon={<Gauge className="h-5 w-5" aria-hidden="true" />}
        />
        <KpiCard
          title="Tank Overflow"
          value={formatVolume(activeScenario.annualOverflowLitres)}
          unit="/ yr"
          subtitle={`Year-end storage: ${formatVolume(activeScenario.endingStorageLitres)}`}
          sourceMode="SIMULATED"
          accent={activeScenario.annualOverflowLitres > 0 ? 'warning' : 'neutral'}
          icon={<Waves className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      {/* Weather Card + Campus Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 7-Day Weather Forecast Panel */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-[#F5F8F7]">
                  7-Day Precipitation Forecast
                </h3>
                <p className="text-xs text-[#A2B5B6]">
                  Open-Meteo short-range forecast · {weatherState.data.locationName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <DataBadge mode={weatherState.sourceMode} />
                <button
                  type="button"
                  onClick={refreshWeather}
                  disabled={weatherState.status === 'loading'}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#203D46] bg-[#101E2D] px-2.5 py-1.5 text-xs font-medium text-[#F5F8F7] transition-colors hover:border-[#67BDE5]/50 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      weatherState.status === 'loading' ? 'animate-spin' : ''
                    }`}
                    aria-hidden="true"
                  />
                  Refresh
                </button>
              </div>
            </div>

            {weatherState.errorMessage && (
              <p className="mt-3 rounded-xl border border-[#F2B95B]/40 bg-[#F2B95B]/10 px-3 py-2 text-xs text-[#F2B95B]">
                {weatherState.errorMessage}
              </p>
            )}

            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {weatherState.data.daily.map((day) => {
                const maxMm = Math.max(
                  15,
                  ...weatherState.data.daily.map((d) => d.precipitationMm),
                )
                const barPct = Math.min(100, (day.precipitationMm / maxMm) * 100)
                const shortLabel =
                  day.date.length === 10 ? day.date.slice(5) : day.date

                return (
                  <div
                    key={day.date}
                    className="flex flex-col items-center rounded-xl bg-[#101E2D]/60 px-1 py-2"
                  >
                    <div className="flex h-20 w-4 items-end overflow-hidden rounded-full bg-[#203D46]">
                      <div
                        className="w-full rounded-full bg-[#67BDE5]"
                        style={{ height: `${barPct}%` }}
                      />
                    </div>
                    <span className="mt-2 text-[11px] font-semibold text-[#F5F8F7]">
                      {day.precipitationMm.toFixed(1)}
                    </span>
                    <span className="text-[10px] text-[#A2B5B6]">mm</span>
                    <span className="mt-1 truncate text-[10px] text-[#A2B5B6]">
                      {shortLabel}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-4 space-y-1 border-t border-[#203D46] pt-3 text-xs text-[#A2B5B6]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                7-day total:{' '}
                <strong className="text-[#F5F8F7]">
                  {formatMm(weatherState.data.total7DayMm)}
                </strong>
              </span>
              <span>Updated: {formatTimestamp(weatherState.data.fetchedAt)}</span>
            </div>
            <p className="text-[11px] text-[#A2B5B6]">
              Short-range forecast only; annual scenario models use the separate bundled 12-month rainfall profile.
            </p>
          </div>
        </section>

        {/* Campus Twin Preview */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#F5F8F7]">
                Illustrative Campus Preview
              </h3>
              <p className="text-xs text-[#A2B5B6]">
                Click any building to inspect or edit roof area and occupancy in Campus Twin.
              </p>
            </div>
            <Link
              to="/campus"
              className="text-xs font-semibold text-[#21B889] hover:underline"
            >
              Edit Campus Inputs →
            </Link>
          </div>

          <CampusSvg
            buildings={campus.buildings}
            selectedBuildingId={selectedBuildingId}
            onSelectBuilding={setSelectedBuildingId}
            tankFillPct={activeScenario.finalTankFillPct}
            tankStorageLitres={activeScenario.endingStorageLitres}
            tankCapacityLitres={activeScenario.tankCapacityLitres}
            compact
          />
        </section>
      </div>

      {/* Rainfall & Demand Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#F5F8F7]">
                Monthly Illustrative Rainfall &amp; Gross Runoff
              </h3>
              <p className="text-xs text-[#A2B5B6]">
                Bundled 12-month rainfall profile (independent of 7-day forecast)
              </p>
            </div>
            <DataBadge mode="SAMPLE DATA" />
          </div>
          <AnnualRainfallChart monthlyBreakdown={activeScenario.monthlyBreakdown} />
        </section>

        <section className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#F5F8F7]">
                Monthly Demand &amp; Freshwater Offset
              </h3>
              <p className="text-xs text-[#A2B5B6]">
                Modelled freshwater demand vs rainwater &amp; greywater offset ({activeScenario.scenarioName})
              </p>
            </div>
            <DataBadge mode="SIMULATED" />
          </div>
          <MonthlyDemandChart monthlyBreakdown={activeScenario.monthlyBreakdown} />
        </section>
      </div>
    </div>
  )
}
