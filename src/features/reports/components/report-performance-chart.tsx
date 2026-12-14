"use client";

import { BarChart3 } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SectionCard } from "@/components/ui/section-card";
import { SegmentedControl, type SegmentedOption } from "@/components/ui/segmented-control";
import { formatReportMoney, formatReportNumber } from "@/features/reports/utils/report-format";
import type { MarketingReportRow, ReportKind, VehicleReportRow } from "@/types/reports.types";
import { formatCompactRupiah } from "@/utils/format";

interface ReportPerformanceChartProps {
  kind: ReportKind;
  vehicleRows?: VehicleReportRow[];
  marketingRows?: MarketingReportRow[];
  onSelectVehicle?: (row: VehicleReportRow) => void;
  onSelectMarketing?: (row: MarketingReportRow) => void;
}

type ChartMetric = "gross" | "secondary";

interface ChartDatum {
  key: string;
  fullName: string;
  shortName: string;
  grossValue: number;
  paidValue: number;
  bookings: number;
  metricValue: number;
  utilizationPct?: number;
}

interface TooltipPayloadEntry {
  payload?: ChartDatum;
}

function truncateLabel(value: string, maxLen = 11): string {
  return value.length > maxLen ? `${value.slice(0, maxLen - 1)}…` : value;
}

function buildChartRows(params: {
  kind: ReportKind;
  metric: ChartMetric;
  vehicleRows?: VehicleReportRow[];
  marketingRows?: MarketingReportRow[];
}): ChartDatum[] {
  if (params.kind === "vehicles") {
    return (params.vehicleRows ?? [])
      .map((row) => ({
        key: String(row.vehicle.id),
        fullName: row.vehicle.name,
        shortName: truncateLabel(row.vehicle.name),
        grossValue: row.gross_booking_value,
        paidValue: row.paid_amount,
        bookings: row.bookings,
        metricValue:
          params.metric === "gross"
            ? row.gross_booking_value
            : Number(row.utilization_pct.toFixed(1)),
        utilizationPct: row.utilization_pct,
      }))
      .sort((a, b) => b.metricValue - a.metricValue)
      .slice(0, 6);
  }

  return (params.marketingRows ?? [])
    .map((row, idx) => {
      const label = row.marketing.name ?? "Marketing tidak diketahui";
      return {
        key: `${row.marketing.id ?? "unknown"}-${idx}`,
        fullName: label,
        shortName: truncateLabel(label),
        grossValue: row.gross_booking_value,
        paidValue: row.paid_amount,
        bookings: row.bookings,
        metricValue:
          params.metric === "gross" ? row.gross_booking_value : row.bookings,
      };
    })
    .sort((a, b) => b.metricValue - a.metricValue)
    .slice(0, 6);
}

function renderChartTooltip(
  kind: ReportKind,
  props: { active?: boolean; payload?: readonly TooltipPayloadEntry[] }
): React.JSX.Element | null {
  if (!props.active || !props.payload || props.payload.length === 0) return null;
  const row = props.payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="space-y-1 rounded-xl border border-border bg-popover px-3 py-2 text-[11px] text-popover-foreground shadow-md">
      <p className="font-extrabold text-foreground">{row.fullName}</p>
      <div className="space-y-0.5 tabular-nums">
        <p className="font-semibold text-foreground">
          Nilai: {formatReportMoney(row.grossValue)}
        </p>
        <p className="text-emerald-600 dark:text-emerald-400">
          Terbayar: {formatReportMoney(row.paidValue)}
        </p>
        <p className="text-muted-foreground">
          Trip: {formatReportNumber(row.bookings)} booking
          {kind === "vehicles" && row.utilizationPct !== undefined
            ? ` · ${row.utilizationPct.toFixed(1)}%`
            : ""}
        </p>
      </div>
    </div>
  );
}

function renderTopRankList(
  rows: readonly ChartDatum[],
  kind: ReportKind,
  onSelect: (key: string) => void
): React.JSX.Element {
  return (
    <div className="space-y-1.5 border-t border-border/70 pt-2.5">
      {rows.slice(0, 3).map((item, idx) => (
        <button
          key={item.key}
          type="button"
          onClick={() => {
            onSelect(item.key);
          }}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/25 px-2.5 py-2 text-left text-xs transition-colors hover:border-primary/40 hover:bg-muted/45"
        >
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-primary/12 text-[10px] font-extrabold text-primary tabular-nums">
              #{idx + 1}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">{item.fullName}</p>
              <p className="truncate text-[10px] text-muted-foreground tabular-nums">
                {formatReportNumber(item.bookings)} trip
                {kind === "vehicles" && item.utilizationPct !== undefined
                  ? ` · ${item.utilizationPct.toFixed(1)}% utilisasi`
                  : ""}
              </p>
            </div>
          </div>
          <span className="shrink-0 font-bold tabular-nums text-foreground">
            {formatCompactRupiah(item.grossValue)}
          </span>
        </button>
      ))}
    </div>
  );
}

/** Right-rail Recharts bar chart and clickable top-3 leaderboard for Reports. */
export function ReportPerformanceChart({
  kind,
  vehicleRows,
  marketingRows,
  onSelectVehicle,
  onSelectMarketing,
}: ReportPerformanceChartProps): React.JSX.Element | null {
  const [metric, setMetric] = useState<ChartMetric>("gross");
  const chartData = buildChartRows({ kind, metric, vehicleRows, marketingRows });

  if (chartData.length === 0) return null;

  const metricOptions: readonly SegmentedOption<ChartMetric>[] = [
    { value: "gross", label: "Nilai Booking" },
    { value: "secondary", label: kind === "vehicles" ? "Utilisasi %" : "Total Trip" },
  ];

  const handleBarSelect = (datumKey: string | undefined): void => {
    if (!datumKey) return;
    if (kind === "vehicles" && vehicleRows && onSelectVehicle) {
      const target = vehicleRows.find((r) => String(r.vehicle.id) === datumKey);
      if (target) onSelectVehicle(target);
      return;
    }
    if (kind === "marketing" && marketingRows && onSelectMarketing) {
      const target = marketingRows.find(
        (r, idx) => `${r.marketing.id ?? "unknown"}-${idx}` === datumKey
      );
      if (target) onSelectMarketing(target);
    }
  };

  return (
    <SectionCard
      title={kind === "vehicles" ? "Daftar Performa Armada" : "Daftar Performa Marketing"}
      subtitle="6 teratas · Klik batang atau kartu untuk detail"
      icon={BarChart3}
    >
      <SegmentedControl<ChartMetric>
        options={metricOptions}
        value={metric}
        onValueChange={setMetric}
        fullWidth
        size="sm"
      />

      <div className="h-[210px] w-full">
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={0}
          initialDimension={{ width: 320, height: 210 }}
        >
          <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
            <XAxis
              type="number"
              tickFormatter={(val: number) => {
                if (metric === "gross") return formatCompactRupiah(val);
                return kind === "vehicles" ? `${val}%` : `${val}`;
              }}
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="shortName"
              width={78}
              tick={{ fontSize: 11, fill: "var(--foreground)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)", opacity: 0.35 }}
              content={(tooltipProps) => renderChartTooltip(kind, tooltipProps)}
            />
            <Bar
              dataKey="metricValue"
              fill="var(--primary)"
              radius={[0, 6, 6, 0]}
              barSize={16}
              className="cursor-pointer"
              onClick={(entry) => {
                const datum = (entry as { payload?: ChartDatum }).payload;
                handleBarSelect(datum?.key);
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {renderTopRankList(chartData, kind, handleBarSelect)}
    </SectionCard>
  );
}
