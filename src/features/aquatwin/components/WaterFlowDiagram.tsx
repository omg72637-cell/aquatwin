import { ArrowRight, CloudRain, Droplets, Recycle, Waves } from 'lucide-react'
import { formatPercent, formatVolume } from '../../../lib/formatters'
import type { ScenarioResult } from '../types/aquatwin'

interface WaterFlowDiagramProps {
  scenario: ScenarioResult
}

export function WaterFlowDiagram({ scenario }: WaterFlowDiagramProps) {
  return (
    <div className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[#F5F8F7]">
            Annual Water Flow Balance ({scenario.scenarioName})
          </h3>
          <p className="text-xs text-[#A2B5B6]">
            {scenario.enableGreywater && scenario.enableRainwater
              ? 'Dispatch order: treated greywater applied first, then stored rainwater for remaining non-potable demand.'
              : scenario.enableRainwater
                ? 'Roof runoff enters the shared campus tank before supplying non-potable demand.'
                : 'Baseline supply: 100% of total demand met by conventional freshwater.'}
          </p>
        </div>
        <span className="rounded-full border border-[#67BDE5]/30 bg-[#101E2D] px-3 py-1 text-xs font-semibold text-[#67BDE5]">
          Non-potable coverage: {formatPercent(scenario.nonPotableCoveragePct)}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
        {/* Step 1: Roof Runoff */}
        <div className="flex flex-col justify-between rounded-xl border border-[#203D46] bg-[#101E2D]/70 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#67BDE5]">
            <CloudRain className="h-4 w-4" aria-hidden="true" />
            1. Roof Catchment
          </div>
          <p className="mt-2 font-display text-lg font-bold text-[#F5F8F7]">
            {formatVolume(scenario.annualGrossRunoffLitres)}
          </p>
          <p className="mt-1 text-xs text-[#A2B5B6]">
            Collected: {formatVolume(scenario.annualCollectedLitres)} · Overflow:{' '}
            {formatVolume(scenario.annualOverflowLitres)}
          </p>
        </div>

        {/* Step 2: Greywater Loop */}
        <div className="flex flex-col justify-between rounded-xl border border-[#203D46] bg-[#101E2D]/70 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#21B889]">
            <Recycle className="h-4 w-4" aria-hidden="true" />
            2. Greywater Reuse
          </div>
          <p className="mt-2 font-display text-lg font-bold text-[#F5F8F7]">
            {formatVolume(scenario.annualGreywaterReusedLitres)}
          </p>
          <p className="mt-1 text-xs text-[#A2B5B6]">
            {scenario.enableGreywater
              ? 'Capped by non-potable demand & treatment capacity'
              : 'Greywater loop inactive'}
          </p>
        </div>

        {/* Step 3: Rainwater Used */}
        <div className="flex flex-col justify-between rounded-xl border border-[#203D46] bg-[#101E2D]/70 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#67BDE5]">
            <Waves className="h-4 w-4" aria-hidden="true" />
            3. Rainwater Drawn
          </div>
          <p className="mt-2 font-display text-lg font-bold text-[#F5F8F7]">
            {formatVolume(scenario.annualRainwaterUsedLitres)}
          </p>
          <p className="mt-1 text-xs text-[#A2B5B6]">
            Year-end tank reserve: {formatVolume(scenario.endingStorageLitres)}
          </p>
        </div>

        {/* Step 4: Freshwater Balance */}
        <div className="flex flex-col justify-between rounded-xl border border-[#21B889]/35 bg-[#101E2D]/80 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F2B95B]">
            <Droplets className="h-4 w-4" aria-hidden="true" />
            4. Freshwater Required
          </div>
          <p className="mt-2 font-display text-lg font-bold text-[#F5F8F7]">
            {formatVolume(scenario.annualFreshwaterDemandLitres)}
          </p>
          <div className="mt-1 flex items-center gap-1 text-xs text-[#21B889]">
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Offset: {formatVolume(scenario.annualFreshwaterOffsetLitres)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
