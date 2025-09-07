"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"
import { usePortfolioStore } from "../stores/store"

const COLORS = [
  "hsl(var(--chart-1))", // Green
  "hsl(var(--chart-2))", // Cyan
  "hsl(var(--chart-3))", // Orange
  "hsl(var(--chart-4))", // Purple
  "hsl(var(--chart-5))", // Pink
]

export function PortfolioChart() {
  const { watchlist } = usePortfolioStore()

  const chartData = watchlist
    .filter((token) => token.value > 0)
    .map((token, index) => ({
      name: token.symbol.toUpperCase(),
      value: token.value,
      percentage: 0, // Will be calculated below
      color: COLORS[index % COLORS.length],
    }))

  const total = chartData.reduce((sum, item) => sum + item.value, 0)

  // Calculate percentages
  chartData.forEach((item) => {
    item.percentage = total > 0 ? (item.value / total) * 100 : 0
  })

  if (chartData.length === 0) {
    return (
      <div className="w-full h-64 flex items-center justify-center">
        <p className="text-muted-foreground">No portfolio data available</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value">
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => [
                `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                "Value",
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="space-y-2">
        {chartData.map((item) => (
          <div key={item.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-sm text-foreground">{item.name}</span>
            </div>
            <span className="text-sm text-muted-foreground">{item.percentage.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
