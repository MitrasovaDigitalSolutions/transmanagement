"use client";

import {
  Bus,
  CalendarDays,
  ChevronRight,
  Clock,
  MapPin,
  ReceiptText,
  UserCheck,
} from "lucide-react";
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

function getMobileBadge(booking: Booking, hasPrice: boolean): React.ReactNode {
  if (booking.status === "cancelled") {
    return <StatusChip status="cancelled" className="shrink-0" />;
  }
  if (hasPrice) {
    return <StatusChip status={booking.payment_status} className="shrink-0" />;
  }
  return null;
}

function renderCardHeader(b: Booking, hasPrice: boolean): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="min-w-0 truncate text-xs font-extrabold text-foreground">
        {b.customer_name}
        <span className="ml-1.5 font-mono text-[10px] font-normal text-muted-foreground">
          {b.booking_code ?? `#${b.id}`}
        </span>
      </p>
      {getMobileBadge(b, hasPrice)}
    </div>
  );
}

function renderCardTripMeta(
  dateLabel: string,
  timeStr: string,
  destination: string | null
): React.JSX.Element {
  return (
    <>
      <p className="flex items-center gap-1.5 truncate text-[11px] text-foreground">
        <CalendarDays className="size-3 shrink-0 text-primary" />
        <span className="truncate font-semibold">{dateLabel}</span>
      </p>

      {timeStr || destination ? (
        <p className="flex items-center gap-2 truncate text-[11px] text-muted-foreground">
          {timeStr ? (
            <span className="inline-flex shrink-0 items-center gap-1 font-mono font-medium text-foreground/85">
              <Clock className="size-3 text-muted-foreground/80" />
              <span>{timeStr}</span>
            </span>
          ) : null}
          {destination ? (
            <span className="inline-flex min-w-0 items-center gap-1 truncate">
              <MapPin className="size-3 shrink-0" />
              <span className="truncate">{destination}</span>
            </span>
          ) : null}
        </p>
      ) : null}
    </>
  );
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
  const missingDriver =
    b.status === "confirmed" && b.vehicles.some((bv) => !bv.driver);
  const settleable =
    Boolean(onToggleSelect) &&
    b.status === "confirmed" &&
    b.total_price > 0 &&
    b.payment_status !== "paid";
  const isChecked = selectedIds?.has(b.id) ?? false;

  return (
    <div
      key={b.id}
      className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2.5 shadow-2xs transition-colors"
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
          {renderCardHeader(b, hasPrice)}
          {renderCardTripMeta(dateLabel, timeStr, b.destination)}

          <p className="flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">
            <Bus className="size-3 shrink-0 text-primary" />
            <span className="truncate font-medium text-foreground/90">
              {formatVehiclesSummary(b)}
            </span>
            {missingDriver ? (
              <span className="shrink-0 font-semibold text-amber-600 dark:text-amber-400">
                · Driver kosong
              </span>
            ) : null}
          </p>

          <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
            {hasPrice ? (
              <MoneyText
                amount={b.total_price}
                className="text-xs font-extrabold text-foreground"
              />
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
            <span className="flex min-w-0 items-center gap-1 truncate text-muted-foreground">
              <UserCheck className="size-3 shrink-0" />
              <span className="truncate">{b.marketing?.name ?? "—"}</span>
            </span>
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
