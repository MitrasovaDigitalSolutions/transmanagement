"use client";

import { ChevronRight, ReceiptText } from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import { EmptyState } from "@/components/feedback/empty-state";
import { MoneyText } from "@/components/ui/money-text";
import type { Booking } from "@/types/domain.types";
import { formatDateId, toDateOnly, toTime } from "@/utils/date";

interface BookingMobileCardsProps {
  bookings: Booking[];
  selectedIds?: Set<number>;
  onToggleSelect?: (id: number) => void;
  onSelect: (booking: Booking) => void;
}

function formatVehiclesSummary(booking: Booking): string {
  const names = booking.vehicles.map((bv) => bv.vehicle.name);
  if (names.length <= 2) return names.join(", ");
  return `${names.slice(0, 2).join(", ")} +${names.length - 2}`;
}

function renderMobileCardItem(params: {
  booking: Booking;
  selectedIds?: Set<number>;
  onToggleSelect?: (id: number) => void;
  onSelect: (booking: Booking) => void;
}): React.JSX.Element {
  const { booking: b, selectedIds, onToggleSelect, onSelect } = params;
  const start = toDateOnly(b.start_date);
  const end = toDateOnly(b.end_date) || start;
  const dateLabel =
    start === end
      ? formatDateId(start, "d MMM yyyy")
      : `${formatDateId(start, "d MMM")} – ${formatDateId(end, "d MMM yyyy")}`;
  const timeStr = toTime(b.departure_time);
  const hasPrice =
    b.total_price > 0 || b.dp_amount > 0 || (b.settlement_amount ?? 0) > 0;
  const settleable =
    Boolean(onToggleSelect) &&
    b.status === "confirmed" &&
    b.total_price > 0 &&
    b.payment_status !== "paid";
  const isChecked = selectedIds?.has(b.id) ?? false;
  let statusBadge: React.ReactNode = null;
  if (b.status === "cancelled") {
    statusBadge = <StatusChip status="cancelled" className="shrink-0" />;
  } else if (hasPrice) {
    statusBadge = <StatusChip status={b.payment_status} className="shrink-0" />;
  }

  return (
    <div
      key={b.id}
      className="flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3 shadow-2xs transition-colors"
    >
      {settleable && onToggleSelect ? (
        <input
          type="checkbox"
          aria-label={`Pilih booking ${b.booking_code ?? b.id}`}
          checked={isChecked}
          onChange={() => {
            onToggleSelect(b.id);
          }}
          className="size-4 shrink-0 cursor-pointer rounded border-border accent-primary"
        />
      ) : null}

      <button
        type="button"
        onClick={() => {
          onSelect(b);
        }}
        className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-extrabold text-foreground">
              {b.customer_name}
            </p>
            {statusBadge}
          </div>

          <p className="truncate text-[11px] text-muted-foreground">
            {[dateLabel, timeStr || null, b.destination].filter(Boolean).join(" · ")}
          </p>

          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="truncate font-medium text-foreground/85">
              {formatVehiclesSummary(b)}
            </span>
            {hasPrice ? (
              <MoneyText
                amount={b.total_price}
                className="shrink-0 text-xs font-extrabold text-foreground"
              />
            ) : null}
          </div>
        </div>

        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
      </button>
    </div>
  );
}

export function BookingMobileCards({
  bookings,
  selectedIds,
  onToggleSelect,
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
    <div className="space-y-2 md:hidden">
      {bookings.map((booking) =>
        renderMobileCardItem({ booking, selectedIds, onToggleSelect, onSelect })
      )}
    </div>
  );
}
