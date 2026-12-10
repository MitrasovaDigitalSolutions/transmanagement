"use client";

import { ArrowRight, CalendarCheck2, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { StatusChip } from "@/components/domain/status-chip";
import { SectionCard } from "@/components/ui/section-card";
import type { Booking } from "@/types/domain.types";
import { toTime } from "@/utils/date";

interface DashboardTodayPanelProps {
  todayBookings: Booking[];
  hasError?: boolean;
  onOpenBooking: (booking: Booking) => void;
}

export function DashboardTodayPanel({
  todayBookings,
  hasError = false,
  onOpenBooking,
}: DashboardTodayPanelProps): React.JSX.Element {
  return (
    <SectionCard
      title="Berangkat Hari Ini"
      subtitle="Ketuk trip untuk lihat detail, kwitansi, atau SPJ"
      icon={CalendarCheck2}
      action={
        <Link
          href="/schedules/daily"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
        >
          <span>Jadwal Harian</span>
          <ArrowRight className="size-3" />
        </Link>
      }
    >
      {hasError ? (
        <div className="rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-4 text-center text-xs text-destructive">
          Gagal memuat daftar booking hari ini.
        </div>
      ) : null}

      {!hasError && todayBookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-xs text-muted-foreground">
          Belum ada keberangkatan dijadwalkan untuk hari ini.
        </div>
      ) : null}

      {!hasError && todayBookings.length > 0 ? (
        <div className="space-y-2">
          {todayBookings.map((booking) => {
            const timeStr = toTime(booking.departure_time);
            const missingDriver = booking.vehicles.some((bv) => !bv.driver);
            const hasPrice = booking.total_price > 0 || booking.dp_amount > 0;

            return (
              <button
                key={booking.id}
                type="button"
                onClick={() => {
                  onOpenBooking(booking);
                }}
                className="flex w-full items-start justify-between gap-2.5 rounded-xl border border-border/80 bg-muted/25 p-3 text-left transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {timeStr ? (
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-extrabold text-primary tabular-nums">
                        <Clock className="size-3" />
                        {timeStr}
                      </span>
                    ) : null}
                    <span className="truncate text-xs font-extrabold text-foreground">
                      {booking.customer_name}
                    </span>
                    {missingDriver ? (
                      <StatusChip status="warning" label="Driver kosong" />
                    ) : null}
                  </div>

                  {booking.destination ? (
                    <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                      <MapPin className="size-3 shrink-0 text-primary" />
                      <span className="truncate">{booking.destination}</span>
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    {booking.vehicles.map((bv) => (
                      <span
                        key={bv.id}
                        className="rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-bold text-foreground"
                      >
                        {bv.vehicle.name}
                      </span>
                    ))}
                  </div>
                </div>

                {hasPrice ? (
                  <StatusChip status={booking.payment_status} className="shrink-0" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </SectionCard>
  );
}
