import { formatPercent, formatVolume } from '../../../lib/formatters'

interface SharedTankVisualProps {
  currentStorageLitres: number
  capacityLitres: number
  overflowLitres: number
  label?: string
}

export function SharedTankVisual({
  currentStorageLitres,
  capacityLitres,
  overflowLitres,
  label = 'Shared Campus Tank (End of Year)',
}: SharedTankVisualProps) {
  const safeCapacity = Math.max(0, capacityLitres)
  const boundedStorage = Math.min(safeCapacity, Math.max(0, currentStorageLitres))
  const fillPct =
    safeCapacity > 0 ? Math.min(100, Math.max(0, (boundedStorage / safeCapacity) * 100)) : 0

  return (
    <div className="rounded-2xl border border-[#203D46] bg-[#17303B] p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-[#F5F8F7]">
          {label}
        </h3>
        <span className="text-xs font-semibold text-[#67BDE5]">
          {formatPercent(fillPct)}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-5">
        {/* Proportional Tank Column */}
        <div
          className="relative h-36 w-24 shrink-0 overflow-hidden rounded-xl border-2 border-[#67BDE5]/50 bg-[#101E2D]"
          role="img"
          aria-label={`Shared storage tank filled to ${fillPct.toFixed(1)} percent (${formatVolume(boundedStorage)} of ${formatVolume(safeCapacity)})`}
        >
          <div
            className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-[#21B889] to-[#67BDE5] transition-all duration-300"
            style={{ height: `${fillPct}%` }}
          />
          <div className="relative z-10 flex h-full flex-col items-center justify-center px-1 text-center">
            <span className="rounded bg-[#101E2D]/80 px-1.5 py-0.5 text-xs font-bold text-[#F5F8F7]">
              {formatVolume(boundedStorage)}
            </span>
          </div>
        </div>

        <dl className="grid flex-1 grid-cols-1 gap-2 text-xs">
          <div className="rounded-lg bg-[#101E2D]/60 px-3 py-2">
            <dt className="text-[#A2B5B6]">Calculated Storage</dt>
            <dd className="mt-0.5 font-semibold text-[#F5F8F7]">
              {formatVolume(boundedStorage)}
            </dd>
          </div>
          <div className="rounded-lg bg-[#101E2D]/60 px-3 py-2">
            <dt className="text-[#A2B5B6]">Tank Capacity</dt>
            <dd className="mt-0.5 font-semibold text-[#F5F8F7]">
              {formatVolume(safeCapacity)}
            </dd>
          </div>
          <div className="rounded-lg bg-[#101E2D]/60 px-3 py-2">
            <dt className="text-[#A2B5B6]">Modelled Overflow</dt>
            <dd
              className={`mt-0.5 font-semibold ${
                overflowLitres > 0 ? 'text-[#F2B95B]' : 'text-[#21B889]'
              }`}
            >
              {formatVolume(overflowLitres)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
