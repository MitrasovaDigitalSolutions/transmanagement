"use client";

import {
  CheckCircle2,
  FileDown,
  MapPin,
  Pencil,
  Phone,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingDetailVehicles } from "@/features/schedules/components/booking-detail-vehicles";
import type { Booking } from "@/types/domain.types";
import { toTime } from "@/utils/date";
import { formatRupiah } from "@/utils/format";

interface BookingDetailBodyProps {
  booking: Booking;
  dateLabel: string;
  canUpdate: boolean;
  canDelete: boolean;
  onClose: () => void;
  onEdit: (booking: Booking) => void;
  onRequestSettle?: (booking: Booking) => void;
  onRequestCancel: (booking: Booking) => void;
}

export function BookingDetailBody({
  booking,
  dateLabel,
  canUpdate,
  canDelete,
  onClose,
  onEdit,
  onRequestSettle,
  onRequestCancel,
}: BookingDetailBodyProps): React.JSX.Element {
  const timeStr = toTime(booking.departure_time);
  const hasPhone = Boolean(booking.customer_phone && booking.customer_phone !== "-");
  const hasPricing = booking.total_price > 0 || booking.dp_amount > 0;
  const isConfirmed = booking.status === "confirmed";
  const canSettle =
    isConfirmed &&
    canUpdate &&
    booking.total_price > 0 &&
    booking.payment_status !== "paid";

  return (
    <div className="space-y-3 pt-2 text-xs">
      <div className="space-y-1.5 rounded-xl border border-border bg-muted/30 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-foreground">{booking.customer_name}</p>
            {booking.customer_address ? (
              <p className="text-[11px] text-muted-foreground">{booking.customer_address}</p>
            ) : null}
          </div>
          {hasPhone ? (
            <a
              href={`tel:${booking.customer_phone}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-semibold text-primary hover:bg-muted"
            >
              <Phone className="size-3" />
              <span>{booking.customer_phone}</span>
            </a>
          ) : null}
        </div>
        {booking.marketing ? (
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <UserCheck className="size-3.5 text-primary" />
            Marketing: <strong className="text-foreground">{booking.marketing.name}</strong>
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5 rounded-xl border border-border bg-muted/30 p-3">
        <p className="font-bold text-foreground">
          {dateLabel}
          {timeStr ? ` · ${timeStr} WIB` : ""}
        </p>
        {booking.destination ? (
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-3.5 text-primary" />
            <span>Tujuan: <strong className="text-foreground">{booking.destination}</strong></span>
          </p>
        ) : null}
        {booking.pickup_point ? (
          <p className="text-muted-foreground">
            Titik Jemput: <strong className="text-foreground">{booking.pickup_point}</strong>
          </p>
        ) : null}
        {booking.passenger_count ? (
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <Users className="size-3.5 text-primary" />
            <span>Penumpang: <strong className="text-foreground">{booking.passenger_count} orang</strong></span>
          </p>
        ) : null}
        {booking.facilities && booking.facilities.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1 pt-1">
            <Sparkles className="size-3.5 text-primary" />
            {booking.facilities.map((f) => (
              <span key={f.id} className="rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold">
                {f.name}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <BookingDetailVehicles booking={booking} />

      {hasPricing ? (
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
          <div>
            <p className="text-[11px] text-muted-foreground">Total</p>
            <p className="font-mono font-extrabold text-foreground">{formatRupiah(booking.total_price)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">DP</p>
            <p className="font-mono font-extrabold text-foreground">{formatRupiah(booking.dp_amount)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Sisa</p>
            <p className="font-mono font-extrabold text-foreground">{formatRupiah(booking.remaining_amount)}</p>
          </div>
        </div>
      ) : null}

      {booking.notes ? (
        <div className="rounded-xl border border-border bg-muted/30 p-3">
          <p className="text-[11px] text-muted-foreground">Catatan</p>
          <p className="mt-0.5 whitespace-pre-line text-foreground">{booking.notes}</p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        {isConfirmed ? (
          <a
            href={`/api/bookings/${booking.id}/kwitansi/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <FileDown className="size-3.5 text-primary" />
            <span>Cetak Kwitansi PDF</span>
          </a>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap items-center gap-2">
          {canSettle && onRequestSettle ? (
            <Button type="button" variant="outline" size="sm" onClick={() => { onClose(); onRequestSettle(booking); }} className="h-9 gap-1.5 rounded-xl border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300">
              <CheckCircle2 className="size-3.5" />
              <span>Tandai Lunas</span>
            </Button>
          ) : null}
          {isConfirmed && canDelete ? (
            <Button type="button" variant="destructive" size="sm" onClick={() => { onClose(); onRequestCancel(booking); }} className="h-9 gap-1.5 rounded-xl text-xs font-semibold">
              <Trash2 className="size-3.5" />
              <span>Batalkan</span>
            </Button>
          ) : null}
          {isConfirmed && canUpdate ? (
            <Button type="button" size="sm" onClick={() => { onClose(); onEdit(booking); }} className="h-9 gap-1.5 rounded-xl text-xs font-semibold">
              <Pencil className="size-3.5" />
              <span>Edit</span>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
