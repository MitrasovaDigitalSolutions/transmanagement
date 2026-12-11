"use client";

import { BarChart3 } from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SectionCard } from "@/components/ui/section-card";
import {
  formatCompactRupiah,
  formatTrendBucketLabel,
} from "@/features/dashboard/utils/analytics-helpers";
import { cn } from "@/lib/utils";
import type {
  AnalyticsGranularity,
  AnalyticsTrendPoint,
} from "@/types/analytics.types";
import { formatRupiah } from "@/utils/format";

interface DashboardAnalyticsTrendCardProps {
  trend: AnalyticsTrendPoint[];
  granularity: AnalyticsGranularity;
}

type TrendMetric = "revenue" | "bookings";

interface ChartDatum extends AnalyticsTrendPoint {
  label: string;
}

interface TooltipPayloadEntry {
  payload?: ChartDatum;
}

function renderTrendTooltip(
  metric: TrendMetric,
  props: { active?: boolean; payload?: readonly TooltipPayloadEntry[] }
): React.JSX.Element | null {
  if (!props.active || !props.payload || props.payload.length === 0) {
    return null;
  }
  const row = props.payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="space-y-1 rounded-xl border border-border bg-popover px-3 py-2 text-[11px] text-popover-foreground shadow-md">
      <p className="font-extrabold text-foreground">{row.period}</p>
      {metric === "revenue" ? (
        <div className="space-y-0.5 tabular-nums">
          <p className="font-semibold text-emerald-600 dark:text-emerald-400">
            Masuk: {formatRupiah(row.revenue)}
          </p>
          <p className="font-semibold text-amber-600 dark:text-amber-400">
            Sisa: {formatRupiah(row.outstanding)}
          </p>
        </div>
      ) : (
        <div className="space-y-0.5 tabular-nums">
          <p className="font-semibold text-primary">
            Terkonfirmasi: {row.bookings} trip
          </p>
          <p className="font-semibold text-rose-600 dark:text-rose-400">
            Dibatalkan: {row.cancelled} trip
          </p>
        </div>
      )}
    </div>
  );
}

function renderMetricSwitch(
  metric: TrendMetric,
  onChange: (next: TrendMetric) => void
): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="hidden items-center gap-2.5 text-[10px] font-medium text-muted-foreground sm:flex">
        <span className="inline-flex items-center gap-1">
          <span
            className={cn(
              "size-2 rounded-full",
              metric === "revenue" ? "bg-emerald-500" : "bg-blue-600"
            )}
          />
          {metric === "revenue" ? "Masuk" : "Konfirm"}
        </span>
        <span className="inline-flex items-center gap-1">
          <span
            className={cn(
              "size-2 rounded-full",
              metric === "revenue" ? "bg-amber-500" : "bg-rose-500"
            )}
          />
          {metric === "revenue" ? "Sisa" : "Batal"}
        </span>
      </div>

      <div className="inline-flex rounded-xl border border-border bg-muted/60 p-0.5 text-[11px] font-semibold">
        <button
          type="button"
          onClick={() => { onChange("revenue"); }}
          className={cn(
            "rounded-lg px-2.5 py-0.5 transition-colors",
            metric === "revenue"
              ? "bg-card text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Pendapatan
        </button>
        <button
          type="button"
          onClick={() => { onChange("bookings"); }}
          className={cn(
            "rounded-lg px-2.5 py-0.5 transition-colors",
            metric === "bookings"
              ? "bg-card text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Booking
        </button>
      </div>
    </div>
  );
}

function renderChartBody(
  data: ChartDatum[],
  metric: TrendMetric
): React.JSX.Element {
  if (metric === "revenue") {
    return (
      <AreaChart data={data} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="dashRevenueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.32} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="dashOutstandingGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.22} />
            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
          axisLine={false}
          tickLine={false}
          minTickGap={16}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => (v === 0 ? "0" : formatCompactRupiah(v).replace("Rp ", ""))}
        />
        <Tooltip content={(p) => renderTrendTooltip("revenue", p)} />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#10b981"
          strokeWidth={2}
          fill="url(#dashRevenueGrad)"
        />
        <Area
          type="monotone"
          dataKey="outstanding"
          stroke="#f59e0b"
          strokeWidth={1.75}
          strokeDasharray="4 3"
          fill="url(#dashOutstandingGrad)"
        />
      </AreaChart>
    );
  }

  return (
    <BarChart data={data} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
      <XAxis
        dataKey="label"
        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
        axisLine={false}
        tickLine={false}
        minTickGap={16}
      />
      <YAxis
        allowDecimals={false}
        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
        axisLine={false}
        tickLine={false}
      />
      <Tooltip content={(p) => renderTrendTooltip("bookings", p)} />
      <Bar dataKey="bookings" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={22} />
      <Bar dataKey="cancelled" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={22} />
    </BarChart>
  );
}

export function DashboardAnalyticsTrendCard({
  trend,
  granularity,
}: DashboardAnalyticsTrendCardProps): React.JSX.Element {
  const [metric, setMetric] = useState<TrendMetric>("revenue");
  const chartData: ChartDatum[] = trend.map((point) => ({
    ...point,
    label: formatTrendBucketLabel(point.period, granularity),
  }));

  return (
    <SectionCard
      title="Tren Pendapatan & Booking"
      icon={BarChart3}
      action={renderMetricSwitch(metric, setMetric)}
      className="p-3.5 sm:p-4"
    >
      {chartData.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-xs text-muted-foreground">
          Belum ada data tren pada rentang tanggal ini.
        </div>
      ) : (
        <div className="h-[170px] w-full sm:h-[185px]">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 520, height: 180 }}
          >
            {renderChartBody(chartData, metric)}
          </ResponsiveContainer>
        </div>
      )}
    </SectionCard>
  );
}
