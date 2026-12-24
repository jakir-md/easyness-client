"use client";

import { formatCurrency } from "@/lib/utils";
import { ChartPoint } from "@/types";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface RevenueChartProps {
  title: string;
  subtitle?: string;
  data: ChartPoint[];
  metricLabel?: string;
}

export default function RevenueChart({
  title,
  subtitle,
  data,
  metricLabel = "Revenue",
}: RevenueChartProps) {
  return (
    <div className="surface-card rounded-2xl p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:mb-6">
        <div>
          <h3 className="font-editorial text-base font-semibold text-foreground sm:text-lg">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          <span className="h-2 w-2 rounded-full bg-primary" />
          Last 7 Days
        </span>
      </div>

      <div className="h-[220px] w-full sm:h-[270px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
          >
            <defs>
              <linearGradient id="easynessRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--chart-1)"
                  stopOpacity={0.28}
                />
                <stop
                  offset="95%"
                  stopColor="var(--chart-1)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--line-subtle)"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
            />
            <YAxis
              width={56}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
              tickFormatter={(v) => `৳${v}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--surface-card)",
                borderColor: "var(--line-subtle)",
                borderRadius: "12px",
                boxShadow: "var(--shadow-elevated)",
                fontSize: "12px",
              }}
              formatter={(value: any) => [formatCurrency(Number(value)), metricLabel]}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--chart-1)"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#easynessRevenueGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
