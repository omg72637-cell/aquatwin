import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { DataBadge } from '../../../components/ui/DataBadge'
import { KpiCard } from '../../../components/ui/KpiCard'
import { SliderNumberInput } from '../../../components/ui/SliderNumberInput'
import { useAquaTwin } from '../../../hooks/useAquaTwin'
import {
  formatLitresExact,
  formatPercent,
  formatVolume,
} from '../../../lib/formatters'
import { SharedTankVisual } from '../components/SharedTankVisual'

export function WaterCalculatorScreen() {
  const {
    calculatorInput,
    updateCalculatorInput,
    resetCalculator,
    calculatorResult,
  } = useAquaTwin()
  const [showEquations, setShowEquations] = useState(false)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-bold text-[#F5F8F7] sm:text-2xl">
              Water Calculator
            </h2>
            <DataBadge mode="SIMULATED" label="UNIT CALCULATOR" />
          </div>
          <p className="text-xs text-[#A2B5B6] sm:text-sm">
            Test single-period rainfall capture, tank inflow, overflow, and non-potable demand coverage using transparent equations.
          </p>
        </div>

        <button
          type="button"
          onClick={resetCalculator}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#203D46] bg-[#101E2D] px-3.5 py-2 text-xs font-semibold text-[#F5F8F7] transition-colors hover:border-[#F2B95B]/50 hover:text-[#F2B95B] sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Calculator
        </button>
      </div>

      {/* Output KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          title="Gross Runoff"
          value={formatLitresExact(calculatorResult.grossRunoffLitres)}
          unit={`/ ${calculatorInput.periodDays}d`}
          subtitle="rainfall × roof area × coefficient"
          sourceMode="SIMULATED"
          accent="blue"
        />
        <KpiCard
          title="Accepted Tank Inflow"
          value={formatLitresExact(calculatorResult.acceptedInflowLitres)}
          unit={`/ ${calculatorInput.periodDays}d`}
          subtitle={`Overflow: ${formatLitresExact(calculatorResult.overflowLitres)}`}
          sourceMode="SIMULATED"
          accent={calculatorResult.overflowLitres > 0 ? 'warning' : 'blue'}
        />
        <KpiCard
          title="Rainwater Actually Used"
          value={formatLitresExact(calculatorResult.rainwaterUsedLitres)}
          unit={`/ ${calculatorInput.periodDays}d`}
          subtitle={`Non-potable coverage: ${formatPercent(calculatorResult.nonPotableCoveragePct)}`}
          sourceMode="SIMULATED"
          accent="green"
        />
      </div>

      {/* Main Calculator Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Editable Inputs */}
        <section className="space-y-3 rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5 lg:col-span-7">
          <h3 className="font-display text-base font-bold text-[#F5F8F7]">
            Input Parameters
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SliderNumberInput
              label="Period Rainfall"
              value={calculatorInput.rainfallMm}
              min={0}
              max={600}
              step={1}
              unit="mm"
              onChange={(val) => updateCalculatorInput({ rainfallMm: val })}
            />
            <SliderNumberInput
              label="Roof Area"
              value={calculatorInput.roofAreaM2}
              min={0}
              max={10000}
              step={50}
              unit="m²"
              onChange={(val) => updateCalculatorInput({ roofAreaM2: val })}
            />
            <SliderNumberInput
              label="Runoff Coefficient"
              value={calculatorInput.runoffCoefficient}
              min={0}
              max={1}
              step={0.01}
              unit="ratio"
              onChange={(val) =>
                updateCalculatorInput({ runoffCoefficient: val })
              }
            />
            <SliderNumberInput
              label="Tank Capacity"
              value={calculatorInput.tankCapacityLitres}
              min={0}
              max={500000}
              step={1000}
              unit="L"
              onChange={(val) =>
                updateCalculatorInput({ tankCapacityLitres: val })
              }
            />
            <SliderNumberInput
              label="Initial Storage"
              value={calculatorInput.initialStorageLitres}
              min={0}
              max={Math.max(0, calculatorInput.tankCapacityLitres)}
              step={500}
              unit="L"
              hint="Automatically bounded between 0 and tank capacity"
              onChange={(val) =>
                updateCalculatorInput({ initialStorageLitres: val })
              }
            />
            <SliderNumberInput
              label="Daily Campus Demand"
              value={calculatorInput.dailyDemandLitres}
              min={0}
              max={200000}
              step={500}
              unit="L/day"
              onChange={(val) =>
                updateCalculatorInput({ dailyDemandLitres: val })
              }
            />
            <SliderNumberInput
              label="Period Duration"
              value={calculatorInput.periodDays}
              min={1}
              max={365}
              step={1}
              unit="days"
              onChange={(val) => updateCalculatorInput({ periodDays: val })}
            />
            <SliderNumberInput
              label="Non-Potable Share"
              value={calculatorInput.nonPotableDemandShare}
              min={0}
              max={1}
              step={0.05}
              unit="ratio"
              onChange={(val) =>
                updateCalculatorInput({ nonPotableDemandShare: val })
              }
            />
          </div>
        </section>

        {/* Detailed Outputs & Tank Visual */}
        <div className="space-y-4 lg:col-span-5">
          <SharedTankVisual
            currentStorageLitres={calculatorResult.endingStorageLitres}
            capacityLitres={calculatorInput.tankCapacityLitres}
            overflowLitres={calculatorResult.overflowLitres}
            label="Period-End Tank Storage"
          />

          <section className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5">
            <h3 className="font-display text-base font-bold text-[#F5F8F7]">
              Period Balance Breakdown
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between border-b border-[#203D46] py-1.5">
                <dt className="text-[#A2B5B6]">Gross Runoff</dt>
                <dd className="font-semibold text-[#67BDE5]">
                  {formatLitresExact(calculatorResult.grossRunoffLitres)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#203D46] py-1.5">
                <dt className="text-[#A2B5B6]">Accepted Tank Inflow</dt>
                <dd className="font-semibold text-[#F5F8F7]">
                  {formatLitresExact(calculatorResult.acceptedInflowLitres)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#203D46] py-1.5">
                <dt className="text-[#A2B5B6]">Tank Overflow</dt>
                <dd className="font-semibold text-[#F2B95B]">
                  {formatLitresExact(calculatorResult.overflowLitres)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#203D46] py-1.5">
                <dt className="text-[#A2B5B6]">Non-Potable Demand</dt>
                <dd className="font-semibold text-[#F5F8F7]">
                  {formatVolume(calculatorResult.nonPotableDemandLitres)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#203D46] py-1.5">
                <dt className="text-[#A2B5B6]">Rainwater Used</dt>
                <dd className="font-semibold text-[#21B889]">
                  {formatLitresExact(calculatorResult.rainwaterUsedLitres)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#203D46] py-1.5">
                <dt className="text-[#A2B5B6]">Ending Storage</dt>
                <dd className="font-semibold text-[#F5F8F7]">
                  {formatLitresExact(calculatorResult.endingStorageLitres)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <dt className="text-[#A2B5B6]">Non-Potable Coverage</dt>
                <dd className="font-semibold text-[#21B889]">
                  {formatPercent(calculatorResult.nonPotableCoveragePct)}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      {/* Expandable Formula Explanation */}
      <section className="rounded-2xl border border-[#203D46] bg-[#17303B]">
        <button
          type="button"
          aria-expanded={showEquations}
          onClick={() => setShowEquations((prev) => !prev)}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left sm:px-5"
        >
          <span className="font-display text-sm font-bold text-[#F5F8F7] sm:text-base">
            How is this calculated?
          </span>
          {showEquations ? (
            <ChevronUp className="h-4 w-4 text-[#A2B5B6]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#A2B5B6]" aria-hidden="true" />
          )}
        </button>

        {showEquations && (
          <div className="space-y-3 border-t border-[#203D46] px-4 py-4 text-xs text-[#A2B5B6] sm:px-5 sm:text-sm">
            <div className="rounded-xl bg-[#101E2D]/70 p-3 font-mono text-xs text-[#F5F8F7]">
              grossRunoff (L) = rainfall (mm) × roofArea (m²) × runoffCoefficient
            </div>
            <div className="rounded-xl bg-[#101E2D]/70 p-3 font-mono text-xs text-[#F5F8F7]">
              availableBeforeUse = initialStorage + grossRunoff
              <br />
              overflow = max(0, availableBeforeUse − tankCapacity)
              <br />
              waterAvailable = min(tankCapacity, availableBeforeUse)
              <br />
              acceptedInflow = max(0, waterAvailable − initialStorage)
            </div>
            <div className="rounded-xl bg-[#101E2D]/70 p-3 font-mono text-xs text-[#F5F8F7]">
              nonPotableDemand = dailyDemand × periodDays × nonPotableDemandShare
              <br />
              rainwaterUsed = min(waterAvailable, nonPotableDemand)
              <br />
              endingStorage = waterAvailable − rainwaterUsed
              <br />
              coverage (%) = nonPotableDemand &gt; 0 ? (rainwaterUsed / nonPotableDemand) × 100 : 0
            </div>
            <p className="text-xs text-[#A2B5B6]">
              1 mm of rainfall over 1 m² equals 1 litre of gross precipitation before applying the roof runoff coefficient. Unused tank storage and overflow are never counted as water saved.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
