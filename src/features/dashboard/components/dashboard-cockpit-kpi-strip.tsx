"use client";

import { AlertTriangle, Bus, CalendarCheck, Wallet } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { formatCompactRupiah } from "@/features/dashboard/utils/analytics-helpers";
import { cn } from "@/lib/utils";
import type { AnalyticsKpi } from "@/types/analytics.types";

interface DashboardCockpitKpiStripProps {
  readyCount: number;
  totalCount: number;
  recordedCount: number;
  todayBookingsCount: number;
  upcomingBookingsCount: number;
  unpaidCount: number;
  totalRemainingAmount: number;
  attentionCount: number;
  analyticsKpi?: AnalyticsKpi | null;
  onFocusAttention: () => void;
}

export function DashboardCockpitKpiStrip(
  props: DashboardCockpitKpiStripProps
): React.JSX.Element {
  const kpi = props.analyticsKpi;
  const utilText = kpi
    ? `Utilisasi ${kpi.fleet_utilization_pct.toFixed(1).replace(/\.0$/, "")}%`
    : `${props.recordedCount} terbooking`;

  const cardClass =
    "flex h-full flex-col justify-between gap-1.5 rounded-2xl border border-border bg-card p-3 shadow-2xs transition-colors hover:border-primary/40 hover:bg-muted/20";

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      <Link href="/schedules/daily" className="block">
        <Card className={cardClass}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-muted-foreground">
              Armada Hari Ini
            </span>
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
              <Bus className="size-3.5" />
            </span>
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-foreground tabular-nums sm:text-xl">
              {props.readyCount} / {props.totalCount}{" "}
              <span className="text-xs font-semibold text-muted-foreground">siap</span>
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {props.recordedCount} terbooking · {utilText}
            </p>
          </div>
        </Card>
      </Link>

      <Link href="/bookings?status=confirmed" className="block">
        <Card className={cardClass}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-muted-foreground">
              {kpi ? "Pendapatan Masuk" : "Belum Lunas"}
            </span>
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary/12 text-primary">
              <Wallet className="size-3.5" />
            </span>
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-foreground tabular-nums sm:text-xl">
              {kpi ? formatCompactRupiah(kpi.revenue) : props.unpaidCount}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {kpi
                ? `Gross ${formatCompactRupiah(kpi.gross_booking_value)} · Sisa ${formatCompactRupiah(kpi.outstanding)}`
                : `Sisa ${formatCompactRupiah(props.totalRemainingAmount)}`}
            </p>
          </div>
        </Card>
      </Link>

      <Link href="/schedules" className="block">
        <Card className={cardClass}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-muted-foreground">
              {kpi ? "Booking Periode" : "Berangkat Hari Ini"}
            </span>
            <span className="flex size-7 items-center justify-center rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-400">
              <CalendarCheck className="size-3.5" />
            </span>
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-foreground tabular-nums sm:text-xl">
              {kpi ? `${kpi.bookings_confirmed} trip` : props.todayBookingsCount}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {props.todayBookingsCount} hari ini · {props.upcomingBookingsCount} 7 hr depan
            </p>
          </div>
        </Card>
      </Link>

      <button
        type="button"
        onClick={props.onFocusAttention}
        className="block w-full text-left"
      >
        <Card className={cardClass}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-muted-foreground">
              Perlu Perhatian
            </span>
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-lg",
                props.attentionCount > 0
                  ? "bg-rose-500/12 text-rose-600 dark:text-rose-400"
                  : "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
              )}
            >
              <AlertTriangle className="size-3.5" />
            </span>
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-foreground tabular-nums sm:text-xl">
              {props.attentionCount}{" "}
              <span className="text-xs font-semibold text-muted-foreground">item</span>
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {props.attentionCount > 0
                ? "H-3 lunas · kru · dok/SIM"
                : "Semua operasional aman"}
            </p>
          </div>
        </Card>
      </button>
    </div>
  );
}
