import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Clock,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Booking } from "@/types/domain.types";
import { formatDateId, toDateOnly, toTime } from "@/utils/date";

interface TodayUpcomingBookingsPanelProps {
  todayBookings: Booking[];
  upcomingBookings: Booking[];
  hasError?: boolean;
}

function renderBookingItem(booking: Booking, isToday: boolean): React.JSX.Element {
  const start = toDateOnly(booking.start_date);
  const end = toDateOnly(booking.end_date) || start;
  const dateLabel =
    start === end
      ? formatDateId(start, "d MMM")
      : `${formatDateId(start, "d MMM")} – ${formatDateId(end, "d MMM")}`;
  const timeStr = toTime(booking.departure_time);
  const missingDriver = booking.vehicles.some((bv) => !bv.driver);
  const hasPrice = booking.total_price > 0 || booking.dp_amount > 0;

  return (
    <Link
      key={booking.id}
      href={`/bookings?q=${encodeURIComponent(booking.customer_name)}`}
      className="flex items-start justify-between gap-2.5 rounded-xl border border-border/80 bg-muted/25 p-3 transition-colors hover:border-primary/40 hover:bg-muted/50"
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] font-bold text-primary">
            {booking.booking_code ?? `#${booking.id}`}
          </span>
          <span className="truncate text-xs font-extrabold text-foreground">
            {booking.customer_name}
          </span>
          {missingDriver ? (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="size-2.5" />
              <span>Driver kosong</span>
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-muted-foreground">
          {!isToday ? (
            <span className="font-semibold text-foreground/90">{dateLabel}</span>
          ) : null}
          {timeStr ? (
            <span className="inline-flex items-center gap-1 font-mono font-semibold text-foreground/90">
              <Clock className="size-3 text-primary" />
              {timeStr}
            </span>
          ) : null}
          {booking.destination ? (
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="size-3 shrink-0" />
              <span className="truncate">{booking.destination}</span>
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1 pt-0.5">
          {booking.vehicles.map((bv) => (
            <span
              key={bv.id}
              className="rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground"
            >
              {bv.vehicle.code}
            </span>
          ))}
        </div>
      </div>

      {hasPrice ? (
        <StatusBadge status={booking.payment_status} className="shrink-0" />
      ) : null}
    </Link>
  );
}

export function TodayUpcomingBookingsPanel({
  todayBookings,
  upcomingBookings,
  hasError,
}: TodayUpcomingBookingsPanelProps): React.JSX.Element {
  const isEmpty = todayBookings.length === 0 && upcomingBookings.length === 0;

  return (
    <Card className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-2xs sm:p-5">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CalendarClock className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-foreground">
                Keberangkatan Hari Ini & Segera
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Armada terbooking hari ini & 7 hari ke depan
              </p>
            </div>
          </div>
          <Link
            href="/bookings"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <span>Semua</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {hasError ? (
          <p className="rounded-xl border border-rose-500/25 bg-rose-500/5 px-3 py-2.5 text-xs text-rose-600 dark:text-rose-400">
            Gagal memuat data booking dari server.
          </p>
        ) : null}

        {!hasError && isEmpty ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-6 text-center text-xs text-muted-foreground">
            Belum ada jadwal keberangkatan hari ini maupun 7 hari ke depan.
          </div>
        ) : null}

        {todayBookings.length > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <span className="size-2 animate-pulse rounded-full bg-blue-500" />
              <p className="text-[11px] font-bold tracking-wide text-foreground uppercase">
                Hari Ini ({todayBookings.length})
              </p>
            </div>
            <div className="space-y-2">
              {todayBookings.map((b) => renderBookingItem(b, true))}
            </div>
          </div>
        ) : null}

        {upcomingBookings.length > 0 ? (
          <div className="space-y-2">
            <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
              Segera Berangkat ({upcomingBookings.length})
            </p>
            <div className="space-y-2">
              {upcomingBookings.map((b) => renderBookingItem(b, false))}
            </div>
          </div>
        ) : null}
      </div>
    </Card>
  );
}
