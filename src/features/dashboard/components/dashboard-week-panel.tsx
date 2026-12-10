"use client";

import { ArrowRight, CalendarRange } from "lucide-react";
import Link from "next/link";
import { StatusChip } from "@/components/domain/status-chip";
import { SectionCard } from "@/components/ui/section-card";
import type { Booking } from "@/types/domain.types";
import { formatDateId, shiftDateOnly, toDateOnly, toTime } from "@/utils/date";

interface DashboardWeekPanelProps {
  todayYmd: string;
  upcomingBookings: Booking[];
  hasError?: boolean;
  onOpenBooking: (booking: Booking) => void;
}

export function DashboardWeekPanel({
  todayYmd,
  upcomingBookings,
  hasError = false,
  onOpenBooking,
}: DashboardWeekPanelProps): React.JSX.Element {
  const days = Array.from({ length: 7 }, (_, i) => {
    const ymd = shiftDateOnly(todayYmd, i + 1);
    const count = upcomingBookings.filter((b) => {
      const start = toDateOnly(b.start_date);
      const end = toDateOnly(b.end_date) || start;
      return Boolean(start && start <= ymd && end >= ymd);
    }).length;
    return {
      ymd,
      shortDay: formatDateId(ymd, "EEE"),
      dayNum: formatDateId(ymd, "d"),
      count,
    };
  });

  return (
    <SectionCard
      title="7 Hari ke Depan"
      subtitle="Kepadatan agenda dan jadwal keberangkatan terdekat"
      icon={CalendarRange}
      action={
        <Link
          href="/schedules"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
        >
          <span>Kalender</span>
          <ArrowRight className="size-3" />
        </Link>
      }
    >
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((d) => (
          <Link
            key={d.ymd}
            href={`/schedules/daily?date=${d.ymd}`}
            className="flex flex-col items-center rounded-xl border border-border/80 bg-muted/25 px-1 py-2 text-center transition-colors hover:border-primary/40 hover:bg-muted/50"
          >
            <span className="text-[10px] font-medium text-muted-foreground capitalize">
              {d.shortDay}
            </span>
            <span className="mt-0.5 text-xs font-extrabold text-foreground tabular-nums">
              {d.dayNum}
            </span>
            <span
              className={
                d.count > 0
                  ? "mt-1 rounded-full bg-primary/15 px-1.5 py-0 text-[10px] font-bold text-primary tabular-nums"
                  : "mt-1 text-[10px] text-muted-foreground/60"
              }
            >
              {d.count > 0 ? `${d.count}` : "·"}
            </span>
          </Link>
        ))}
      </div>

      {!hasError && upcomingBookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-5 text-center text-xs text-muted-foreground">
          Belum ada keberangkatan terjadwal dalam 7 hari ke depan.
        </div>
      ) : null}

      {!hasError && upcomingBookings.length > 0 ? (
        <div className="space-y-2">
          {upcomingBookings.slice(0, 6).map((b) => {
            const start = toDateOnly(b.start_date);
            const end = toDateOnly(b.end_date) || start;
            const dateLabel =
              start === end
                ? formatDateId(start, "d MMM")
                : `${formatDateId(start, "d MMM")} – ${formatDateId(end, "d MMM")}`;
            const timeStr = toTime(b.departure_time);
            const hasPrice = b.total_price > 0 || b.dp_amount > 0;

            return (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  onOpenBooking(b);
                }}
                className="flex w-full items-center justify-between gap-2.5 rounded-xl border border-border/80 bg-muted/20 px-3 py-2 text-left transition-colors hover:border-primary/40 hover:bg-muted/40"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-foreground">
                    {dateLabel}
                    {timeStr ? (
                      <span className="ml-1.5 font-mono text-[11px] text-primary">
                        {timeStr}
                      </span>
                    ) : null}{" "}
                    · {b.customer_name}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {b.destination ?? "Tujuan belum diisi"} ·{" "}
                    {b.vehicles.map((bv) => bv.vehicle.name).join(", ")}
                  </p>
                </div>
                {hasPrice ? (
                  <StatusChip status={b.payment_status} className="shrink-0" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </SectionCard>
  );
}
