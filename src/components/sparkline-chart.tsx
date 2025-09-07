"use client"

import { LineChart, Line, ResponsiveContainer } from "recharts"

interface SparklineChartProps {
  data: number[]
  isPositive: boolean
}

export function SparklineChart({ data, isPositive }: SparklineChartProps) {
  if (!data || data.length === 0) {
    return <div className="w-16 h-8 bg-muted rounded" />
  }

  const chartData = data.map((price, index) => ({
    index,
    price,
  }))

  const color = isPositive ? "hsl(var(--chart-1))" : "hsl(var(--destructive))"

  return (
    <div className="w-16 h-8">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <Line type="monotone" dataKey="price" stroke={color} strokeWidth={1.5} dot={false} activeDot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
