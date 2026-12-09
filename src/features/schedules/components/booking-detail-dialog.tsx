"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { BookingDetailBody } from "@/features/schedules/components/booking-detail-body";
import { useIsSmallScreen } from "@/hooks/use-is-small-screen";
import type { Booking } from "@/types/domain.types";
import { formatDateId, toDateOnly } from "@/utils/date";

interface BookingDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Booking | null;
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (booking: Booking) => void;
  onRequestSettle?: (booking: Booking) => void;
  onRequestCancel: (booking: Booking) => void;
}

export function BookingDetailDialog({
  open,
  onOpenChange,
  booking,
  canUpdate,
  canDelete,
  onEdit,
  onRequestSettle,
  onRequestCancel,
}: BookingDetailDialogProps): React.JSX.Element | null {
  const isSmallScreen = useIsSmallScreen();
  const [copied, setCopied] = useState(false);

  if (!booking) return null;

  const code = booking.booking_code ?? `BK-${booking.id}`;
  const start = toDateOnly(booking.start_date);
  const end = toDateOnly(booking.end_date) || start;
  const dateLabel =
    start === end
      ? formatDateId(start, "d MMMM yyyy")
      : `${formatDateId(start, "d MMM")} – ${formatDateId(end, "d MMM yyyy")}`;
  const hasPricing = booking.total_price > 0 || booking.dp_amount > 0;

  const handleCopyCode = (): void => {
    void navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => { setCopied(false); }, 1500);
    });
  };

  const headerBadges = (
    <div className="mb-1 flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={handleCopyCode}
        title="Salin kode booking"
        className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-bold text-primary hover:bg-primary/15"
      >
        <span>{code}</span>
        {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
      </button>
      <StatusBadge status={booking.status} />
      {hasPricing ? <StatusBadge status={booking.payment_status} /> : null}
    </div>
  );

  const body = (
    <BookingDetailBody
      booking={booking}
      dateLabel={dateLabel}
      canUpdate={canUpdate}
      canDelete={canDelete}
      onClose={() => { onOpenChange(false); }}
      onEdit={onEdit}
      onRequestSettle={onRequestSettle}
      onRequestCancel={onRequestCancel}
    />
  );

  if (isSmallScreen) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="flex max-h-[90vh] flex-col rounded-t-3xl p-5"
        >
          <SheetHeader className="shrink-0 border-b border-border p-0 pb-3 text-left">
            {headerBadges}
            <SheetTitle className="text-base font-extrabold">
              Detail Booking
            </SheetTitle>
            <SheetDescription className="text-xs">{dateLabel}</SheetDescription>
          </SheetHeader>
          <Scrollable className="min-h-0 flex-1 pr-1">{body}</Scrollable>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={
        <div className="flex flex-col items-start gap-0.5">
          {headerBadges}
          <span>Detail Booking</span>
        </div>
      }
      description={dateLabel}
    >
      {body}
    </BaseDialog>
  );
}
