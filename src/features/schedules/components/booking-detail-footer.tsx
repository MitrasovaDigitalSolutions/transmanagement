"use client";

import { CheckCircle2, Download, Lock, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { StickyActionBar } from "@/components/ui/sticky-action-bar";
import { isBookingLockedByPaid } from "@/features/schedules/utils/booking-helpers";
import type { Booking, Vehicle } from "@/types/domain.types";

interface BookingDetailFooterProps {
  booking: Booking | null;
  vehicle: Vehicle | null;
  canUpdate: boolean;
  canDelete: boolean;
  onClose: () => void;
  onEdit?: (booking: Booking) => void;
  onRequestSettle?: (booking: Booking) => void;
  onRequestCancel?: (booking: Booking) => void;
}

export function BookingDetailFooter({
  booking,
  vehicle,
  canUpdate,
  canDelete,
  onClose,
  onEdit,
  onRequestSettle,
  onRequestCancel,
}: BookingDetailFooterProps): React.JSX.Element | null {
  const [menuOpen, setMenuOpen] = useState(false);

  if (!booking) {
    if (!vehicle) return null;
    return (
      <StickyActionBar
        right={
          <Button
            render={<Link href={`/vehicles/${vehicle.id}`} />}
            variant="outline"
            size="sm"
            className="h-9 rounded-xl text-xs font-semibold"
          >
            Detail Unit
          </Button>
        }
      />
    );
  }

  const isConfirmed = booking.status === "confirmed";
  const isPaidLocked = isBookingLockedByPaid(booking);
  const canSettle =
    isConfirmed &&
    canUpdate &&
    booking.total_price > 0 &&
    !isPaidLocked &&
    Boolean(onRequestSettle);
  const canEditBooking = isConfirmed && !isPaidLocked && canUpdate && Boolean(onEdit);
  const canCancel = isConfirmed && !isPaidLocked && canDelete && Boolean(onRequestCancel);
  const hasMenu = canCancel || Boolean(vehicle);

  const overflowMenu = hasMenu ? (
    <Popover open={menuOpen} onOpenChange={setMenuOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1 rounded-xl px-3 text-xs font-semibold"
          />
        }
      >
        <MoreHorizontal className="size-4" />
        <span className="hidden sm:inline">Lainnya</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-48 p-1.5">
        {vehicle ? (
          <Link
            href={`/vehicles/${vehicle.id}`}
            onClick={() => { setMenuOpen(false); }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <span>Detail Unit {vehicle.name}</span>
          </Link>
        ) : null}
        {canCancel && onRequestCancel ? (
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onClose();
              onRequestCancel(booking);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
          >
            <Trash2 className="size-3.5" />
            <span>Batalkan Booking</span>
          </button>
        ) : null}
      </PopoverContent>
    </Popover>
  ) : undefined;

  const primaryActions = (
    <>
      {canSettle && onRequestSettle ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            onClose();
            onRequestSettle(booking);
          }}
          className="h-9 gap-1.5 rounded-xl border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
        >
          <CheckCircle2 className="size-3.5" />
          <span>Tandai Lunas</span>
        </Button>
      ) : null}
      {canEditBooking && onEdit ? (
        <Button
          type="button"
          size="sm"
          onClick={() => {
            onClose();
            onEdit(booking);
          }}
          className="h-9 gap-1.5 rounded-xl px-4 text-xs font-semibold"
        >
          <Pencil className="size-3.5" />
          <span>Edit Booking</span>
        </Button>
      ) : null}
      {isConfirmed && isPaidLocked ? (
        <span className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <Lock className="size-3.5" />
          <span>Booking Lunas</span>
        </span>
      ) : null}
    </>
  );

  const documentActions = (
    <div className="flex items-center gap-2">
      {isConfirmed ? (
        <a
          href={`/api/bookings/${booking.id}/kwitansi/pdf`}
          download
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/5 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
        >
          <Download className="size-3.5" />
          <span>Kwitansi PDF</span>
        </a>
      ) : null}
      {overflowMenu}
    </div>
  );

  return <StickyActionBar left={documentActions} right={primaryActions} />;
}
