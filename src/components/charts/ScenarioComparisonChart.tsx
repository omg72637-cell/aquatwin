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
import type { ScenarioResult } from '../../features/aquatwin/types/aquatwin'

interface ScenarioComparisonChartProps {
  scenarios: readonly ScenarioResult[]
}

export function ScenarioComparisonChart({
  scenarios,
}: ScenarioComparisonChartProps) {
  const data = scenarios.map((s) => ({
    name: s.scenarioName,
    freshwaterKL: Number((s.annualFreshwaterDemandLitres / 1000).toFixed(1)),
    rainwaterKL: Number((s.annualRainwaterUsedLitres / 1000).toFixed(1)),
    greywaterKL: Number((s.annualGreywaterReusedLitres / 1000).toFixed(1)),
    overflowKL: Number((s.annualOverflowLitres / 1000).toFixed(1)),
  }))

  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#203D46" />
          <XAxis dataKey="name" stroke="#A2B5B6" fontSize={12} />
          <YAxis
            stroke="#A2B5B6"
            fontSize={12}
            label={{
              value: 'kL / year',
              angle: -90,
              position: 'insideLeft',
              fill: '#A2B5B6',
              fontSize: 11,
            }}
          />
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
            fill="#F2B95B"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="rainwaterKL"
            name="Rainwater Used (kL)"
            fill="#67BDE5"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="greywaterKL"
            name="Greywater Reused (kL)"
            fill="#21B889"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="overflowKL"
            name="Tank Overflow (kL)"
            fill="#A2B5B6"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
