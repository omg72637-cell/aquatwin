import { RotateCcw } from 'lucide-react'
import { DataBadge } from '../../../components/ui/DataBadge'
import { SliderNumberInput } from '../../../components/ui/SliderNumberInput'
import { useAquaTwin } from '../../../hooks/useAquaTwin'
import {
  formatAreaM2,
  formatLitresExact,
  formatPercent,
  formatVolume,
} from '../../../lib/formatters'
import {
  calculateBuildingDailyDemand,
  calculateRunoff,
} from '../calculations/waterEngine'
import { CampusSvg } from '../components/CampusSvg'
import { SharedTankVisual } from '../components/SharedTankVisual'
import type { ScenarioId } from '../types/aquatwin'

export function CampusScreen() {
  const {
    campus,
    campusDataMode,
    selectedBuildingId,
    setSelectedBuildingId,
    updateBuilding,
    waterConfig,
    updateWaterConfig,
    activeScenarioId,
    setActiveScenarioId,
    scenarios,
    activeScenario,
    resetAllToSample,
  } = useAquaTwin()

  const selectedBuilding =
    campus.buildings.find((b) => b.id === selectedBuildingId) ??
    campus.buildings[0]

  const selectedDailyDemand = selectedBuilding
    ? calculateBuildingDailyDemand(selectedBuilding)
    : 0
  const selectedAnnualRunoff = selectedBuilding
    ? calculateRunoff(
        activeScenario.annualRainfallMm,
        selectedBuilding.roofAreaM2,
        selectedBuilding.runoffCoefficient,
      )
    : 0

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-bold text-[#F5F8F7] sm:text-2xl">
              Campus Twin
            </h2>
            <DataBadge mode={campusDataMode} />
          </div>
          <p className="text-xs text-[#A2B5B6] sm:text-sm">
            Click any illustrative building to adjust roof area, runoff coefficient, or occupancy. Tank fill reflects calculated storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Campus twin active scenario"
            value={activeScenarioId}
            onChange={(e) => setActiveScenarioId(e.target.value as ScenarioId)}
            className="rounded-xl border border-[#203D46] bg-[#101E2D] px-3 py-2 text-xs font-semibold text-[#F5F8F7] focus:border-[#67BDE5] focus:outline-none"
          >
            {scenarios
              .filter((s) => s.scenarioId !== 'baseline')
              .map((s) => (
                <option key={s.scenarioId} value={s.scenarioId}>
                  {s.scenarioName}
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={resetAllToSample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#203D46] bg-[#101E2D] px-3 py-2 text-xs font-semibold text-[#F5F8F7] transition-colors hover:border-[#F2B95B]/50 hover:text-[#F2B95B]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Sample Campus
          </button>
        </div>
      </div>

      {/* Main Twin Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: SVG Campus + Shared Tank */}
        <div className="space-y-4 lg:col-span-7">
          <CampusSvg
            buildings={campus.buildings}
            selectedBuildingId={selectedBuilding?.id ?? ''}
            onSelectBuilding={setSelectedBuildingId}
            tankFillPct={activeScenario.finalTankFillPct}
            tankStorageLitres={activeScenario.endingStorageLitres}
            tankCapacityLitres={activeScenario.tankCapacityLitres}
          />

          {/* Quick Building Selector Pills for Mobile Accessibility */}
          <div className="flex flex-wrap gap-2">
            {campus.buildings.map((b) => {
              const active = b.id === selectedBuilding?.id
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBuildingId(b.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#21B889] bg-[#21B889]/15 text-[#21B889]'
                      : 'border-[#203D46] bg-[#17303B] text-[#A2B5B6] hover:text-[#F5F8F7]'
                  }`}
                >
                  {b.name}
                </button>
              )
            })}
          </div>

          {/* Live Campus Aggregate Summary */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#203D46] bg-[#17303B] p-3">
              <p className="text-[11px] text-[#A2B5B6]">Active Roof Area</p>
              <p className="mt-1 font-display text-base font-bold text-[#F5F8F7]">
                {formatAreaM2(activeScenario.totalRoofAreaM2)}
              </p>
            </div>
            <div className="rounded-xl border border-[#203D46] bg-[#17303B] p-3">
              <p className="text-[11px] text-[#A2B5B6]">Campus Daily Demand</p>
              <p className="mt-1 font-display text-base font-bold text-[#F5F8F7]">
                {formatVolume(activeScenario.campusDailyDemandLitres)}/d
              </p>
            </div>
            <div className="rounded-xl border border-[#203D46] bg-[#17303B] p-3">
              <p className="text-[11px] text-[#A2B5B6]">Freshwater Offset (Annual)</p>
              <p className="mt-1 font-display text-base font-bold text-[#21B889]">
                {formatVolume(activeScenario.annualFreshwaterOffsetLitres)}/yr
              </p>
            </div>
            <div className="rounded-xl border border-[#203D46] bg-[#17303B] p-3">
              <p className="text-[11px] text-[#A2B5B6]">Non-Potable Coverage</p>
              <p className="mt-1 font-display text-base font-bold text-[#67BDE5]">
                {formatPercent(activeScenario.nonPotableCoveragePct)}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Building Editor + Shared Tank Controls */}
        <div className="space-y-4 lg:col-span-5">
          {selectedBuilding && (
            <section className="space-y-4 rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold tracking-wider text-[#21B889] uppercase">
                    Selected Building
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#F5F8F7]">
                    {selectedBuilding.name}
                  </h3>
                  <p className="text-xs text-[#A2B5B6]">
                    {selectedBuilding.category} · Daily demand:{' '}
                    <strong className="text-[#F5F8F7]">
                      {formatLitresExact(selectedDailyDemand)}/day
                    </strong>{' '}
                    · Est. runoff:{' '}
                    <strong className="text-[#67BDE5]">
                      {formatVolume(selectedAnnualRunoff)}/yr
                    </strong>
                  </p>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#203D46] bg-[#101E2D] px-3 py-1.5 text-xs font-semibold text-[#F5F8F7]">
                  <input
                    type="checkbox"
                    checked={selectedBuilding.included}
                    onChange={(e) =>
                      updateBuilding(selectedBuilding.id, {
                        included: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#21B889]"
                  />
                  Included
                </label>
              </div>

              <div className="space-y-3">
                <SliderNumberInput
                  label="Roof Area"
                  value={selectedBuilding.roofAreaM2}
                  min={0}
                  max={5000}
                  step={50}
                  unit="m²"
                  onChange={(val) =>
                    updateBuilding(selectedBuilding.id, { roofAreaM2: val })
                  }
                />

                <SliderNumberInput
                  label="Runoff Coefficient"
                  value={selectedBuilding.runoffCoefficient}
                  min={0}
                  max={1}
                  step={0.01}
                  unit="ratio"
                  hint="Typical impervious roof surface: 0.75 – 0.90"
                  onChange={(val) =>
                    updateBuilding(selectedBuilding.id, {
                      runoffCoefficient: val,
                    })
                  }
                />

                <SliderNumberInput
                  label="Occupants"
                  value={selectedBuilding.occupants}
                  min={0}
                  max={2000}
                  step={10}
                  unit="people"
                  onChange={(val) =>
                    updateBuilding(selectedBuilding.id, { occupants: val })
                  }
                />

                <SliderNumberInput
                  label="Per-Person Demand"
                  value={selectedBuilding.litresPerPersonPerDay}
                  min={0}
                  max={250}
                  step={5}
                  unit="L/p/day"
                  onChange={(val) =>
                    updateBuilding(selectedBuilding.id, {
                      litresPerPersonPerDay: val,
                    })
                  }
                />

                <SliderNumberInput
                  label="Occupancy Factor"
                  value={selectedBuilding.occupancyFactor}
                  min={0}
                  max={1}
                  step={0.05}
                  unit="ratio"
                  hint="Average fraction of days/capacity occupied"
                  onChange={(val) =>
                    updateBuilding(selectedBuilding.id, {
                      occupancyFactor: val,
                    })
                  }
                />
              </div>
            </section>
          )}

          {/* Shared Tank Storage & Capacity */}
          <section className="space-y-3 rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5">
            <SharedTankVisual
              currentStorageLitres={activeScenario.endingStorageLitres}
              capacityLitres={activeScenario.tankCapacityLitres}
              overflowLitres={activeScenario.annualOverflowLitres}
            />

            <SliderNumberInput
              label="Shared Tank Capacity"
              value={waterConfig.tankCapacityLitres}
              min={0}
              max={1000000}
              step={5000}
              unit="L"
              hint="Updates shared campus storage across Dashboard, Scenario Lab, and Report"
              onChange={(val) =>
                updateWaterConfig({ tankCapacityLitres: val })
              }
            />
          </section>
        </div>
      </div>
    </div>
  )
}
