"use client";

import { CalendarDays, ChevronRight, MapPin, ReceiptText } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Booking } from "@/types/domain.types";
import { formatDateId, toDateOnly } from "@/utils/date";
import { formatRupiah } from "@/utils/format";

interface BookingMobileCardsProps {
  bookings: Booking[];
  onSelect: (booking: Booking) => void;
}

export function BookingMobileCards({
  bookings,
  onSelect,
}: BookingMobileCardsProps): React.JSX.Element {
  if (bookings.length === 0) {
    return (
      <EmptyState
        icon={<ReceiptText className="size-6" />}
        title="Belum ada data booking"
        description="Tidak ada transaksi booking yang cocok dengan filter."
      />
    );
  }

  return (
    <div className="space-y-2.5 md:hidden">
      {bookings.map((b) => {
        const start = toDateOnly(b.start_date);
        const end = toDateOnly(b.end_date) || start;
        const dateLabel =
          start === end
            ? formatDateId(start, "d MMM yyyy")
            : `${formatDateId(start, "d MMM")} – ${formatDateId(end, "d MMM yyyy")}`;
        const hasPrice = b.total_price > 0 || b.dp_amount > 0;

        return (
          <button
            key={b.id}
            type="button"
            onClick={() => {
              onSelect(b);
            }}
            className="flex w-full items-start justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 text-left shadow-2xs transition-colors active:bg-muted/60"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[11px] font-bold text-primary">
                  {b.booking_code ?? `#${b.id}`}
                </span>
                <StatusBadge status={b.status} />
                {hasPrice ? <StatusBadge status={b.payment_status} /> : null}
              </div>

              <p className="truncate text-sm font-extrabold text-foreground">
                {b.customer_name}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-semibold text-foreground/90">
                  <CalendarDays className="size-3 text-primary" />
                  {dateLabel}
                </span>
                {b.destination ? (
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="size-3" />
                    {b.destination}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap gap-1">
                  {b.vehicles.map((bv) => (
                    <span
                      key={bv.id}
                      className="rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground"
                    >
                      {bv.vehicle.code}
                    </span>
                  ))}
                </div>
                {hasPrice ? (
                  <span className="font-mono text-xs font-extrabold text-foreground">
                    {formatRupiah(b.total_price)}
                  </span>
                ) : null}
              </div>
            </div>

            <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
          </button>
        );
      })}
    </div>
  );
}
