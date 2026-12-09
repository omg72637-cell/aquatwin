import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { ScenarioComparisonChart } from '../../../components/charts/ScenarioComparisonChart'
import { DataBadge } from '../../../components/ui/DataBadge'
import { SliderNumberInput } from '../../../components/ui/SliderNumberInput'
import { useAquaTwin } from '../../../hooks/useAquaTwin'
import { formatPercent, formatVolume } from '../../../lib/formatters'
import { WaterFlowDiagram } from '../components/WaterFlowDiagram'
import type { ScenarioId } from '../types/aquatwin'

export function ScenarioLabScreen() {
  const {
    waterConfig,
    updateWaterConfig,
    scenarios,
    resetAllToSample,
  } = useAquaTwin()

  const [focusedScenarioId, setFocusedScenarioId] =
    useState<ScenarioId>('combined')

  const focusedScenario =
    scenarios.find((s) => s.scenarioId === focusedScenarioId) ?? scenarios[2]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-bold text-[#F5F8F7] sm:text-2xl">
              Scenario Lab
            </h2>
            <DataBadge mode="SIMULATED" label="3-SCENARIO ENGINE" />
          </div>
          <p className="text-xs text-[#A2B5B6] sm:text-sm">
            Compare Current System, Rainwater Harvesting, and Rainwater + Greywater. Combined mode dispatches greywater first to preserve tank storage.
          </p>
        </div>

        <button
          type="button"
          onClick={resetAllToSample}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#203D46] bg-[#101E2D] px-3.5 py-2 text-xs font-semibold text-[#F5F8F7] transition-colors hover:border-[#F2B95B]/50 hover:text-[#F2B95B] sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset to Sample Scenario
        </button>
      </div>

      {/* Three Scenario Comparison Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {scenarios.map((scenario) => {
          const isFocused = scenario.scenarioId === focusedScenario.scenarioId
          return (
            <button
              key={scenario.scenarioId}
              type="button"
              onClick={() => setFocusedScenarioId(scenario.scenarioId)}
              aria-pressed={isFocused}
              className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-colors sm:p-5 ${
                isFocused
                  ? 'border-[#21B889] bg-[#17303B] ring-1 ring-[#21B889]/40'
                  : 'border-[#203D46] bg-[#17303B]/80 hover:border-[#67BDE5]/45'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#F5F8F7]">
                    {scenario.scenarioName}
                  </h3>
                  <DataBadge
                    mode="SIMULATED"
                    label={isFocused ? 'INSPECTING' : 'SELECT'}
                  />
                </div>
                <p className="mt-1 text-xs text-[#A2B5B6]">
                  {scenario.description}
                </p>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#101E2D]/70 p-2.5">
                  <dt className="text-[#A2B5B6]">Freshwater Required / yr</dt>
                  <dd className="mt-0.5 font-display text-sm font-bold text-[#F2B95B]">
                    {formatVolume(scenario.annualFreshwaterDemandLitres)}/yr
                  </dd>
                </div>
                <div className="rounded-xl bg-[#101E2D]/70 p-2.5">
                  <dt className="text-[#A2B5B6]">Non-Potable Coverage</dt>
                  <dd className="mt-0.5 font-display text-sm font-bold text-[#21B889]">
                    {formatPercent(scenario.nonPotableCoveragePct)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#101E2D]/70 p-2.5">
                  <dt className="text-[#A2B5B6]">Rainwater Used / yr</dt>
                  <dd className="mt-0.5 font-semibold text-[#67BDE5]">
                    {formatVolume(scenario.annualRainwaterUsedLitres)}/yr
                  </dd>
                </div>
                <div className="rounded-xl bg-[#101E2D]/70 p-2.5">
                  <dt className="text-[#A2B5B6]">Greywater Reused / yr</dt>
                  <dd className="mt-0.5 font-semibold text-[#21B889]">
                    {formatVolume(scenario.annualGreywaterReusedLitres)}/yr
                  </dd>
                </div>
                <div className="col-span-2 flex items-center justify-between rounded-xl bg-[#101E2D]/70 px-2.5 py-2">
                  <span className="text-[#A2B5B6]">Annual Tank Overflow</span>
                  <span className="font-semibold text-[#F5F8F7]">
                    {formatVolume(scenario.annualOverflowLitres)}/yr
                  </span>
                </div>
              </dl>
            </button>
          )
        })}
      </div>

      {/* Controls + Bar Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Instant Controls */}
        <section className="space-y-3 rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-[#F5F8F7]">
            Intervention Controls
          </h3>
          <p className="text-xs text-[#A2B5B6]">
            Adjust tank sizing and greywater recovery to recalculate all three scenarios immediately.
          </p>

          <SliderNumberInput
            label="Shared Tank Capacity"
            value={waterConfig.tankCapacityLitres}
            min={0}
            max={1000000}
            step={5000}
            unit="L"
            onChange={(val) => updateWaterConfig({ tankCapacityLitres: val })}
          />
          <SliderNumberInput
            label="Greywater Recovery Efficiency"
            value={waterConfig.greywaterRecoveryEfficiency}
            min={0}
            max={1}
            step={0.02}
            unit="ratio"
            onChange={(val) =>
              updateWaterConfig({ greywaterRecoveryEfficiency: val })
            }
          />
          <SliderNumberInput
            label="Greywater Treatment Capacity"
            value={waterConfig.greywaterTreatmentCapacityLPerDay}
            min={0}
            max={150000}
            step={1000}
            unit="L/day"
            onChange={(val) =>
              updateWaterConfig({ greywaterTreatmentCapacityLPerDay: val })
            }
          />
          <SliderNumberInput
            label="Non-Potable Demand Share"
            value={waterConfig.nonPotableDemandShare}
            min={0}
            max={1}
            step={0.05}
            unit="ratio"
            onChange={(val) =>
              updateWaterConfig({ nonPotableDemandShare: val })
            }
          />
        </section>

        {/* Side-by-Side Comparison Chart */}
        <section className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#F5F8F7]">
                Annual Freshwater Demand vs Reuse Comparison
              </h3>
              <p className="text-xs text-[#A2B5B6]">
                All values reconciled from shared pure TypeScript simulation
              </p>
            </div>
            <DataBadge mode="SIMULATED" />
          </div>
          <ScenarioComparisonChart scenarios={scenarios} />
        </section>
      </div>

      {/* Water Flow Diagram */}
      <WaterFlowDiagram scenario={focusedScenario} />
    </div>
  )
}
