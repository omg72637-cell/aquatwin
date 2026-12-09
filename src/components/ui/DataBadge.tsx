import type { DataSourceMode } from '../../features/aquatwin/types/aquatwin'

interface DataBadgeProps {
  mode: DataSourceMode
  label?: string
  className?: string
}

const BADGE_STYLES: Record<DataSourceMode, string> = {
  'LIVE DATA': 'border-[#21B889]/40 bg-[#21B889]/15 text-[#21B889]',
  'CACHED DATA': 'border-[#67BDE5]/40 bg-[#67BDE5]/15 text-[#67BDE5]',
  'SAMPLE DATA': 'border-[#F2B95B]/40 bg-[#F2B95B]/15 text-[#F2B95B]',
  SIMULATED: 'border-[#67BDE5]/40 bg-[#203D46] text-[#F5F8F7]',
}

export function DataBadge({ mode, label, className = '' }: DataBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${BADGE_STYLES[mode]} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label ?? mode}
    </span>
  )
}
