"use client";

import {
  Bus,
  FileDown,
  MapPin,
  Phone,
  ReceiptText,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Booking } from "@/types/domain.types";
import { formatDateId } from "@/utils/date";
import { formatRupiah } from "@/utils/format";

interface ScheduleBookingInfoProps {
  booking: Booking;
}

export function ScheduleBookingInfo({
  booking,
}: ScheduleBookingInfoProps): React.JSX.Element {
  const hasPhone = Boolean(booking.customer_phone && booking.customer_phone !== "-");
  const hasPricing = booking.total_price > 0 || booking.dp_amount > 0;

  return (
    <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-foreground">
          <span className="font-mono">
            {booking.booking_code ?? `Booking #${booking.id}`}
          </span>{" "}
          · {formatDateId(booking.start_date, "d MMM")} –{" "}
          {formatDateId(booking.end_date, "d MMM yyyy")}
        </span>
        {hasPricing ? <StatusBadge status={booking.payment_status} /> : null}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-bold text-foreground">
            {booking.customer_name}
          </p>
          {booking.customer_address ? (
            <p className="truncate text-[11px] text-muted-foreground">
              {booking.customer_address}
            </p>
          ) : null}
        </div>
        {hasPhone ? (
          <a
            href={`tel:${booking.customer_phone}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-semibold text-primary hover:bg-muted"
          >
            <Phone className="size-3" />
            <span>{booking.customer_phone}</span>
          </a>
        ) : null}
      </div>

      {booking.marketing ? (
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <UserCheck className="size-3.5 shrink-0 text-primary" />
          <span>Marketing: <strong className="text-foreground">{booking.marketing.name}</strong></span>
        </div>
      ) : null}

      {booking.pickup_point ? (
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary" />
          <span>Titik Jemput: <strong className="text-foreground">{booking.pickup_point}</strong></span>
        </div>
      ) : null}

      {booking.passenger_count ? (
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Users className="size-3.5 shrink-0 text-primary" />
          <span>Penumpang: <strong className="text-foreground">{booking.passenger_count} orang</strong></span>
        </div>
      ) : null}

      {booking.facilities && booking.facilities.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <Sparkles className="size-3.5 shrink-0 text-primary" />
          {booking.facilities.map((facility) => (
            <span key={facility.id} className="rounded-md border border-primary/25 bg-card px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
              {facility.name}
            </span>
          ))}
        </div>
      ) : null}

      {hasPricing ? (
        <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-border/70 bg-card p-2 text-[11px]">
          <div>
            <p className="text-muted-foreground">Total</p>
            <p className="font-bold text-foreground">{formatRupiah(booking.total_price)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">DP</p>
            <p className="font-bold text-foreground">{formatRupiah(booking.dp_amount)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Sisa</p>
            <p className="font-bold text-foreground">{formatRupiah(booking.remaining_amount)}</p>
          </div>
        </div>
      ) : null}

      {booking.vehicles.length > 1 ? (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <Bus className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="text-[11px] text-muted-foreground">
            {booking.vehicles.length} armada:
          </span>
          {booking.vehicles.map((bv) => (
            <span
              key={bv.id}
              className="rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground"
            >
              {bv.vehicle.code}
            </span>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <ReceiptText className="size-3.5 shrink-0" />
          <span>{booking.schedules.length} hari jadwal terikat booking ini</span>
        </div>
      )}
      {booking.status === "confirmed" ? (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-primary/15 pt-2">
          <a
            href={`/api/bookings/${booking.id}/kwitansi/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <FileDown className="size-3.5 text-primary" />
            <span>Kwitansi PDF</span>
          </a>
          {booking.vehicles.map((bv) => (
            <a
              key={bv.id}
              href={`/api/bookings/${booking.id}/spj/${bv.vehicle.id}/pdf?date=${booking.start_date.slice(0, 10)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <FileDown className="size-3.5 text-primary" />
              <span>SPJ {bv.vehicle.code}</span>
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
