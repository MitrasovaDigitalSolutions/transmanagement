"use client";

import { PieChart as PieChartIcon } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { SectionCard } from "@/components/ui/section-card";
import { formatCompactRupiah } from "@/features/dashboard/utils/analytics-helpers";
import { cn } from "@/lib/utils";
import type {
  AnalyticsPaymentRow,
  AnalyticsVehicleTypeRow,
} from "@/types/analytics.types";

interface DashboardAnalyticsBreakdownCardProps {
  payments: AnalyticsPaymentRow[];
  vehicleTypes: AnalyticsVehicleTypeRow[];
}

const PAYMENT_META: Record<
  AnalyticsPaymentRow["status"],
  { label: string; dot: string; color: string }
> = {
  paid: { label: "Lunas", dot: "bg-emerald-500", color: "#10b981" },
  dp_paid: { label: "Sudah DP", dot: "bg-blue-500", color: "#3b82f6" },
  unpaid: { label: "Belum Bayar", dot: "bg-amber-500", color: "#f59e0b" },
};

interface DonutEntry {
  status: AnalyticsPaymentRow["status"];
  name: string;
  count: number;
  amount: number;
  color: string;
}

function renderDonutTooltip(props: {
  active?: boolean;
  payload?: readonly { payload?: DonutEntry }[];
}): React.JSX.Element | null {
  if (!props.active || !props.payload || props.payload.length === 0) return null;
  const entry = props.payload[0]?.payload;
  if (!entry) return null;

  return (
    <div className="rounded-lg border border-border bg-popover px-2.5 py-1.5 text-[11px] text-popover-foreground shadow-md">
      <p className="font-bold">
        {entry.name}: {entry.count} booking
      </p>
      <p className="text-muted-foreground tabular-nums">
        {formatCompactRupiah(entry.amount)}
      </p>
    </div>
  );
}

function renderPaymentLegendRow(
  status: AnalyticsPaymentRow["status"],
  row: AnalyticsPaymentRow | undefined
): React.JSX.Element {
  const meta = PAYMENT_META[status];
  const count = row?.count ?? 0;
  const amount = status === "unpaid" ? (row?.outstanding ?? 0) : (row?.paid_amount ?? 0);

  return (
    <div
      key={status}
      className="flex items-center justify-between gap-2 text-[11px]"
    >
      <span className="flex min-w-0 items-center gap-1.5 font-semibold text-foreground">
        <span className={cn("size-2 shrink-0 rounded-full", meta.dot)} />
        <span className="truncate">{meta.label}</span>
        <span className="text-muted-foreground tabular-nums">({count})</span>
      </span>
      <span className="shrink-0 font-bold text-foreground tabular-nums">
        {formatCompactRupiah(amount)}
      </span>
    </div>
  );
}

export function DashboardAnalyticsBreakdownCard({
  payments,
  vehicleTypes,
}: DashboardAnalyticsBreakdownCardProps): React.JSX.Element {
  const ordered: AnalyticsPaymentRow["status"][] = ["paid", "dp_paid", "unpaid"];
  const payMap = new Map(payments.map((p) => [p.status, p]));
  const donutData: DonutEntry[] = ordered
    .map((status) => {
      const row = payMap.get(status);
      return {
        status,
        name: PAYMENT_META[status].label,
        count: row?.count ?? 0,
        amount: status === "unpaid" ? (row?.outstanding ?? 0) : (row?.paid_amount ?? 0),
        color: PAYMENT_META[status].color,
      };
    })
    .filter((d) => d.count > 0);

  const sortedTypes = [...vehicleTypes].sort(
    (a, b) => b.gross_booking_value - a.gross_booking_value
  );
  const maxGross = sortedTypes[0]?.gross_booking_value ?? 0;

  return (
    <SectionCard
      title="Pembayaran & Tipe"
      icon={PieChartIcon}
      className="p-3.5 sm:p-4 md:col-span-5"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="relative size-[82px] shrink-0">
            {donutData.length > 0 ? (
              <ResponsiveContainer
                width="100%"
                height="100%"
                initialDimension={{ width: 82, height: 82 }}
              >
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={24}
                    outerRadius={38}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {donutData.map((entry) => (
                      <Cell key={entry.status} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={(p) => renderDonutTooltip(p)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex size-full items-center justify-center rounded-full border-4 border-dashed border-muted text-[10px] text-muted-foreground">
                0
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            {ordered.map((status) => renderPaymentLegendRow(status, payMap.get(status)))}
          </div>
        </div>

        <div className="space-y-1.5 border-t border-border/70 pt-2.5">
          <p className="text-[10px] font-extrabold tracking-wide text-muted-foreground uppercase">
            Tipe Armada
          </p>
          {sortedTypes.length === 0 ? (
            <p className="text-[11px] text-muted-foreground">Belum ada data tipe armada.</p>
          ) : (
            <div className="space-y-1.5">
              {sortedTypes.slice(0, 3).map((vt) => {
                const widthPct =
                  maxGross > 0 ? Math.max(8, (vt.gross_booking_value / maxGross) * 100) : 0;
                return (
                  <div key={vt.id} className="space-y-0.5 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-bold text-foreground">{vt.name}</span>
                      <span className="shrink-0 text-muted-foreground tabular-nums">
                        {vt.bookings} trip ·{" "}
                        <strong className="text-foreground">
                          {formatCompactRupiah(vt.revenue)}
                        </strong>
                      </span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
}
