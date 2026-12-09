import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MonthlyBalanceResult } from '../../features/aquatwin/types/aquatwin'

interface MonthlyChartProps {
  monthlyBreakdown: readonly MonthlyBalanceResult[]
}

export function AnnualRainfallChart({ monthlyBreakdown }: MonthlyChartProps) {
  const data = monthlyBreakdown.map((m) => ({
    month: m.month,
    rainfallMm: Number(m.rainfallMm.toFixed(1)),
    runoffKL: Number((m.grossRunoffLitres / 1000).toFixed(1)),
  }))

  return (
    <div className="h-64 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#203D46" />
          <XAxis dataKey="month" stroke="#A2B5B6" fontSize={12} />
          <YAxis stroke="#A2B5B6" fontSize={12} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#17303B',
              borderColor: '#203D46',
              borderRadius: '0.75rem',
              color: '#F5F8F7',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', color: '#A2B5B6' }} />
          <Bar
            dataKey="rainfallMm"
            name="Illustrative Rainfall (mm)"
            fill="#67BDE5"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="runoffKL"
            name="Gross Runoff (kL)"
            fill="#21B889"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function MonthlyDemandChart({ monthlyBreakdown }: MonthlyChartProps) {
  const data = monthlyBreakdown.map((m) => ({
    month: m.month,
    freshwaterKL: Number((m.freshwaterDemandLitres / 1000).toFixed(1)),
    rainwaterKL: Number((m.rainwaterUsedLitres / 1000).toFixed(1)),
    greywaterKL: Number((m.greywaterReusedLitres / 1000).toFixed(1)),
  }))

  return (
    <div className="h-64 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#203D46" />
          <XAxis dataKey="month" stroke="#A2B5B6" fontSize={12} />
          <YAxis stroke="#A2B5B6" fontSize={12} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#17303B',
              borderColor: '#203D46',
              borderRadius: '0.75rem',
              color: '#F5F8F7',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', color: '#A2B5B6' }} />
          <Bar
            dataKey="freshwaterKL"
            name="Freshwater Required (kL)"
            stackId="demand"
            fill="#F2B95B"
          />
          <Bar
            dataKey="rainwaterKL"
            name="Rainwater Used (kL)"
            stackId="demand"
            fill="#67BDE5"
          />
          <Bar
            dataKey="greywaterKL"
            name="Greywater Reused (kL)"
            stackId="demand"
            fill="#21B889"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
