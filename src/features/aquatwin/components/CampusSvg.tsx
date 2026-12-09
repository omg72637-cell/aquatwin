import type { KeyboardEvent } from 'react'
import { formatAreaM2, formatPercent, formatVolume } from '../../../lib/formatters'
import { calculateBuildingDailyDemand } from '../calculations/waterEngine'
import type { Building } from '../types/aquatwin'

interface CampusSvgProps {
  buildings: readonly Building[]
  selectedBuildingId: string
  onSelectBuilding: (id: string) => void
  tankFillPct: number
  tankStorageLitres: number
  tankCapacityLitres: number
  compact?: boolean
}

interface BuildingFootprint {
  x: number
  y: number
  w: number
  h: number
  pipePath: string
}

const BUILDING_LAYOUTS: BuildingFootprint[] = [
  { x: 40, y: 46, w: 200, h: 108, pipePath: 'M 240 100 L 345 100 L 345 190' },
  { x: 40, y: 215, w: 200, h: 108, pipePath: 'M 240 269 L 345 269 L 345 225' },
  { x: 460, y: 46, w: 200, h: 108, pipePath: 'M 460 100 L 375 100 L 375 190' },
  { x: 460, y: 215, w: 200, h: 108, pipePath: 'M 460 269 L 375 269 L 375 225' },
]

export function CampusSvg({
  buildings,
  selectedBuildingId,
  onSelectBuilding,
  tankFillPct,
  tankStorageLitres,
  tankCapacityLitres,
  compact = false,
}: CampusSvgProps) {
  const safeFillPct = Math.min(100, Math.max(0, tankFillPct))
  const tankInnerHeight = 82
  const waterHeight = (safeFillPct / 100) * tankInnerHeight
  const waterY = 174 + (tankInnerHeight - waterHeight)

  const handleKeyDown = (e: KeyboardEvent<SVGGElement>, buildingId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelectBuilding(buildingId)
    }
  }

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[#203D46] bg-[#101E2D] p-3">
      <svg
        viewBox="0 0 700 370"
        className={`h-auto w-full ${compact ? 'max-h-64' : 'max-h-[420px]'}`}
        role="img"
        aria-label="Illustrative campus twin diagram showing buildings, gutters, green zones, and shared rainwater tank"
      >
        {/* Background & Green Campus Lawn Zones */}
        <rect x="0" y="0" width="700" height="370" rx="16" fill="#101E2D" />
        <rect
          x="18"
          y="18"
          width="664"
          height="334"
          rx="14"
          fill="#17303B"
          stroke="#203D46"
          strokeWidth="2"
        />

        {/* Green permeable landscape zones */}
        <rect x="265" y="34" width="170" height="44" rx="10" fill="#21B889" fillOpacity="0.14" stroke="#21B889" strokeOpacity="0.35" strokeDasharray="4 4" />
        <text x="350" y="60" textAnchor="middle" fill="#21B889" fontSize="11" fontWeight="600">
          Green Swale &amp; Courtyard
        </text>

        <rect x="265" y="294" width="170" height="42" rx="10" fill="#21B889" fillOpacity="0.14" stroke="#21B889" strokeOpacity="0.35" strokeDasharray="4 4" />
        <text x="350" y="319" textAnchor="middle" fill="#21B889" fontSize="11" fontWeight="600">
          Landscape Recharge Zone
        </text>

        {/* Gutters & Collection Channels */}
        {buildings.slice(0, 4).map((b, idx) => {
          const layout = BUILDING_LAYOUTS[idx]
          if (!layout) return null
          return (
            <path
              key={`pipe-${b.id}`}
              d={layout.pipePath}
              fill="none"
              stroke={b.included ? '#67BDE5' : '#A2B5B6'}
              strokeWidth={b.included ? '3' : '1.5'}
              strokeDasharray={b.included ? '6 4' : '3 5'}
              strokeOpacity={b.included ? 0.85 : 0.35}
            />
          )
        })}

        {/* Shared Campus Tank */}
        <g aria-label="Shared Campus Tank">
          <rect
            x="306"
            y="148"
            width="108"
            height="120"
            rx="12"
            fill="#101E2D"
            stroke="#67BDE5"
            strokeWidth="2.5"
          />
          <text x="360" y="166" textAnchor="middle" fill="#F5F8F7" fontSize="10.5" fontWeight="700">
            SHARED TANK
          </text>
          {/* Tank interior */}
          <rect
            x="318"
            y="174"
            width="84"
            height={tankInnerHeight}
            rx="6"
            fill="#17303B"
            stroke="#203D46"
            strokeWidth="1.5"
          />
          {waterHeight > 0 && (
            <rect
              x="318"
              y={waterY}
              width="84"
              height={waterHeight}
              rx="4"
              fill="#67BDE5"
              fillOpacity="0.85"
            />
          )}
          <text x="360" y="212" textAnchor="middle" fill="#F5F8F7" fontSize="12" fontWeight="700">
            {formatPercent(safeFillPct)}
          </text>
          <text x="360" y="229" textAnchor="middle" fill="#F5F8F7" fontSize="9.5">
            {formatVolume(tankStorageLitres)} / {formatVolume(tankCapacityLitres)}
          </text>
        </g>

        {/* Selectable Campus Buildings */}
        {buildings.slice(0, 4).map((building, idx) => {
          const layout = BUILDING_LAYOUTS[idx]
          if (!layout) return null
          const isSelected = building.id === selectedBuildingId
          const dailyDemand = calculateBuildingDailyDemand(building)

          return (
            <g
              key={building.id}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`Select ${building.name}`}
              onClick={() => onSelectBuilding(building.id)}
              onKeyDown={(e) => handleKeyDown(e, building.id)}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x={layout.x}
                y={layout.y}
                width={layout.w}
                height={layout.h}
                rx="12"
                fill={building.included ? '#203D46' : '#101E2D'}
                stroke={isSelected ? '#21B889' : building.included ? '#67BDE5' : '#A2B5B6'}
                strokeWidth={isSelected ? '3' : '1.5'}
                strokeOpacity={building.included ? 1 : 0.45}
              />
              {/* Roof gutter highlight strip */}
              <rect
                x={layout.x + 10}
                y={layout.y + 10}
                width={layout.w - 20}
                height="8"
                rx="4"
                fill={building.included ? '#67BDE5' : '#A2B5B6'}
                fillOpacity={building.included ? 0.35 : 0.2}
              />
              <text
                x={layout.x + 14}
                y={layout.y + 38}
                fill="#F5F8F7"
                fontSize="13"
                fontWeight="700"
              >
                {building.name}
              </text>
              <text
                x={layout.x + 14}
                y={layout.y + 56}
                fill="#A2B5B6"
                fontSize="10.5"
              >
                {building.category} · {building.included ? 'Active' : 'Excluded'}
              </text>
              <text
                x={layout.x + 14}
                y={layout.y + 76}
                fill="#67BDE5"
                fontSize="11"
                fontWeight="600"
              >
                Roof: {formatAreaM2(building.roofAreaM2)} · C={building.runoffCoefficient.toFixed(2)}
              </text>
              <text
                x={layout.x + 14}
                y={layout.y + 93}
                fill="#21B889"
                fontSize="11"
                fontWeight="600"
              >
                Demand: {formatVolume(dailyDemand)}/day
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
