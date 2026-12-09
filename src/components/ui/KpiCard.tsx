import type { ReactNode } from 'react'
import type { DataSourceMode } from '../../features/aquatwin/types/aquatwin'
import { DataBadge } from './DataBadge'

interface KpiCardProps {
  title: string
  value: string
  unit?: string
  subtitle?: string
  sourceMode: DataSourceMode
  accent?: 'green' | 'blue' | 'warning' | 'neutral'
  icon?: ReactNode
}

const ACCENT_CLASSES: Record<NonNullable<KpiCardProps['accent']>, string> = {
  green: 'text-[#21B889]',
  blue: 'text-[#67BDE5]',
  warning: 'text-[#F2B95B]',
  neutral: 'text-[#F5F8F7]',
}

export function KpiCard({
  title,
  value,
  unit,
  subtitle,
  sourceMode,
  accent = 'green',
  icon,
}: KpiCardProps) {
  return (
    <article className="print-card flex flex-col justify-between rounded-2xl border border-[#203D46] bg-[#17303B] p-4 shadow-sm transition-colors hover:border-[#67BDE5]/40 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="print-muted text-xs font-semibold tracking-wider text-[#A2B5B6] uppercase">
          {title}
        </span>
        {icon && <span className={ACCENT_CLASSES[accent]}>{icon}</span>}
      </div>

      <div className="mt-3 flex flex-wrap items-baseline gap-1.5">
        <span
          className={`font-display text-2xl font-bold tracking-tight sm:text-3xl ${ACCENT_CLASSES[accent]}`}
        >
          {value}
        </span>
        {unit && (
          <span className="print-muted text-xs font-medium text-[#A2B5B6]">
            {unit}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#203D46]/80">
        {subtitle ? (
          <span className="print-muted text-xs text-[#A2B5B6]">{subtitle}</span>
        ) : (
          <span />
        )}
        <DataBadge mode={sourceMode} />
      </div>
    </article>
  )
}
