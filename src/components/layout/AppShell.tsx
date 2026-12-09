import {
  Building2,
  Calculator,
  Droplets,
  FileSpreadsheet,
  GitCompareArrows,
  LayoutDashboard,
  ShieldAlert,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { DataBadge } from '../ui/DataBadge'
import type { DataSourceMode } from '../../features/aquatwin/types/aquatwin'

interface NavItem {
  to: string
  label: string
  shortLabel: string
  icon: typeof LayoutDashboard
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard },
  { to: '/campus', label: 'Campus Twin', shortLabel: 'Campus', icon: Building2 },
  { to: '/water', label: 'Water Calculator', shortLabel: 'Calculator', icon: Calculator },
  { to: '/scenarios', label: 'Scenario Lab', shortLabel: 'Scenarios', icon: GitCompareArrows },
  { to: '/report', label: 'Impact Report', shortLabel: 'Report', icon: FileSpreadsheet },
  { to: '/resource-control', label: 'Resource Control', shortLabel: 'Control', icon: ShieldAlert },
]

interface AppShellProps {
  children: ReactNode
  campusName?: string
  locationName?: string
  weatherSourceMode?: DataSourceMode
}

export function AppShell({
  children,
  campusName = 'Pune Illustrative Campus',
  locationName = 'Pune, India',
  weatherSourceMode = 'SAMPLE DATA',
}: AppShellProps) {
  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-[#101E2D] text-[#F5F8F7]">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="no-print hidden w-64 shrink-0 flex-col border-r border-[#203D46] bg-[#17303B] lg:flex"
      >
        <div className="flex items-center gap-3 border-b border-[#203D46] px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#21B889]/15 text-[#21B889]">
            <Droplets className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-[#F5F8F7]">
              AquaTwin
            </p>
            <p className="text-xs text-[#A2B5B6]">Water Digital Twin</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#21B889]/15 text-[#21B889] ring-1 ring-[#21B889]/35'
                      : 'text-[#A2B5B6] hover:bg-[#203D46] hover:text-[#F5F8F7]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-[#203D46] p-4">
          <div className="rounded-xl bg-[#101E2D]/70 p-3 text-xs text-[#A2B5B6]">
            <p className="font-semibold text-[#F5F8F7]">Model Prototype</p>
            <p className="mt-1 leading-relaxed">
              Calculations run locally in your browser using illustrative campus inputs and transparent formulas.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[#203D46] bg-[#101E2D]/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#21B889]/15 text-[#21B889] lg:hidden">
              <Droplets className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-display text-sm font-bold text-[#F5F8F7] sm:text-base">
                {campusName}
              </h1>
              <p className="truncate text-xs text-[#A2B5B6]">{locationName}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DataBadge mode="SAMPLE DATA" label="SAMPLE CAMPUS" />
            <DataBadge mode={weatherSourceMode} />
          </div>
        </header>

        <main className="print-container mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 lg:py-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed right-0 bottom-0 left-0 z-30 grid grid-cols-6 border-t border-[#203D46] bg-[#17303B]/95 backdrop-blur lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#21B889]' : 'text-[#A2B5B6] hover:text-[#F5F8F7]'
                }`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="truncate">{item.shortLabel}</span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
