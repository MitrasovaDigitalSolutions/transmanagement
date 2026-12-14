"use client";

import { Check, Copy, Printer } from "lucide-react";
import { useState } from "react";
import {
  StatusChip,
  type SemanticStatusKey,
} from "@/components/domain/status-chip";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { ResponsiveSheet } from "@/components/ui/responsive-sheet";
import { BookingDetailFooter } from "@/features/schedules/components/booking-detail-footer";
import { BookingDetailView } from "@/features/schedules/components/booking-detail-view";
import { ScheduleDetailFallback } from "@/features/schedules/components/schedule-detail-fallback";
import { useBookingQuickActions } from "@/features/schedules/hooks/use-booking-quick-actions";
import { useAuth } from "@/providers/auth-provider";
import type { Booking, Schedule, Vehicle } from "@/types/domain.types";
import { formatDateFullId, formatDateId, toDateOnly } from "@/utils/date";

interface BookingDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking?: Booking | null;
  schedule?: Schedule | null;
  vehicle?: Vehicle | null;
  dateYmd?: string;
  canUpdate?: boolean;
  canDelete?: boolean;
  onEdit?: (booking: Booking) => void;
  onRequestSettle?: (booking: Booking) => void;
  onRequestCancel?: (booking: Booking) => void;
  onActionSuccess?: () => void;
}

function formatBookingRange(booking: Booking | null): string {
  if (!booking) return "";
  const start = toDateOnly(booking.start_date);
  const end = toDateOnly(booking.end_date) || start;
  return start === end
    ? formatDateId(start, "d MMMM yyyy")
    : `${formatDateId(start, "d MMM")} – ${formatDateId(end, "d MMM yyyy")}`;
}

function formatBookingDescription(booking: Booking): string {
  const range = formatBookingRange(booking);
  const destination = booking.destination?.trim();
  return destination ? `${range} · ${destination}` : range;
}

function renderHeaderBottom(params: {
  booking: Booking | null;
  scheduleStatus?: Schedule["status"];
  code: string | null;
  copied: boolean;
  hasPricing: boolean;
  onCopyCode: () => void;
}): React.JSX.Element {
  if (!params.booking) {
    return (
      <div className="pt-0.5">
        <StatusChip status={params.scheduleStatus ?? "ready"} size="xs" />
      </div>
    );
  }
  let primaryStatus: SemanticStatusKey = "confirmed";
  if (params.booking.status === "cancelled") {
    primaryStatus = "cancelled";
  } else if (params.hasPricing) {
    primaryStatus = params.booking.payment_status;
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5">
      <StatusChip status={primaryStatus} size="xs" />
      <span className="text-xs text-muted-foreground/40" aria-hidden="true">
        ·
      </span>
      <button
        type="button"
        onClick={params.onCopyCode}
        title="Salin kode booking"
        className="inline-flex items-center gap-1 rounded px-1 py-0.5 font-mono text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <span>{params.code}</span>
        {params.copied ? (
          <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Copy className="size-3 opacity-70" />
        )}
      </button>
    </div>
  );
}

/** Responsive dialog/drawer displaying booking details with header Kwitansi print action. */
export function BookingDetailSheet({
  open,
  onOpenChange,
  booking,
  schedule,
  vehicle,
  dateYmd,
  canUpdate,
  canDelete,
  onEdit,
  onRequestSettle,
  onRequestCancel,
  onActionSuccess,
}: BookingDetailSheetProps): React.JSX.Element {
  const { can } = useAuth();
  const [copied, setCopied] = useState(false);
  const quickActions = useBookingQuickActions(onActionSuccess);

  const effectiveBooking = booking ?? schedule?.bookingDetail ?? null;
  const effectiveVehicle = schedule?.vehicle ?? vehicle ?? null;
  const effectiveDateYmd =
    (schedule ? toDateOnly(schedule.schedule_date) : dateYmd) ??
    (effectiveBooking ? toDateOnly(effectiveBooking.start_date) : "");

  const effectiveCanUpdate = canUpdate ?? can("bookings.update");
  const effectiveCanDelete = canDelete ?? can("bookings.delete");
  const handleSettle = onRequestSettle ?? quickActions.settleConfirm.requestDelete;
  const handleCancel = onRequestCancel ?? quickActions.cancelConfirm.requestDelete;

  const code = effectiveBooking
    ? effectiveBooking.booking_code ?? `BK-${effectiveBooking.id}`
    : null;
  const hasPricing = Boolean(
    effectiveBooking &&
      (effectiveBooking.total_price > 0 || effectiveBooking.dp_amount > 0)
  );

  const handleCopyCode = (): void => {
    if (!code) return;
    void navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => { setCopied(false); }, 1500);
    });
  };

  const headerBottom = renderHeaderBottom({
    booking: effectiveBooking,
    scheduleStatus: schedule?.status,
    code,
    copied,
    hasPricing,
    onCopyCode: handleCopyCode,
  });

  const headerRight =
    effectiveBooking?.status === "confirmed" ? (
      <a
        href={`/api/bookings/${effectiveBooking.id}/kwitansi/pdf`}
        download
        title="Cetak Kwitansi PDF"
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
      >
        <Printer className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="hidden sm:inline">Cetak Kwitansi</span>
        <span className="sm:hidden">Kwitansi</span>
      </a>
    ) : undefined;

  const settleTarget = quickActions.settleConfirm.target;
  const cancelTarget = quickActions.cancelConfirm.target;

  return (
    <>
      <ResponsiveSheet
        open={open}
        onOpenChange={onOpenChange}
        size={effectiveBooking ? "3xl" : "md"}
        headerBottom={headerBottom}
        headerRight={headerRight}
        title={effectiveBooking ? effectiveBooking.customer_name : (effectiveVehicle?.name ?? "Detail Jadwal")}
        description={
          effectiveBooking
            ? formatBookingDescription(effectiveBooking)
            : formatDateFullId(effectiveDateYmd)
        }
        footer={
          <BookingDetailFooter
            booking={effectiveBooking}
            vehicle={effectiveVehicle}
            canUpdate={effectiveCanUpdate}
            canDelete={effectiveCanDelete}
            onClose={() => { onOpenChange(false); }}
            onEdit={onEdit}
            onRequestSettle={handleSettle}
            onRequestCancel={handleCancel}
          />
        }
      >
        {effectiveBooking ? (
          <BookingDetailView
            booking={effectiveBooking}
            contextVehicle={effectiveVehicle}
            contextDateYmd={effectiveDateYmd}
          />
        ) : (
          <ScheduleDetailFallback
            schedule={schedule ?? null}
            vehicle={effectiveVehicle}
          />
        )}
      </ResponsiveSheet>

      {!onRequestSettle ? (
        <ConfirmDialog
          open={quickActions.settleConfirm.isOpen}
          onOpenChange={quickActions.settleConfirm.setOpen}
          title="Tandai Booking Lunas?"
          description={`Booking "${settleTarget?.booking_code ?? settleTarget?.customer_name ?? ""}" akan dilunasi. DP tetap tercatat terpisah dan pelunasan dihitung dari sisa tagihan.`}
          confirmLabel="Ya, Tandai Lunas"
          isLoading={quickActions.settleMutation.isPending}
          onConfirm={() => { if (settleTarget) quickActions.settleMutation.mutate(settleTarget.id); }}
        />
      ) : null}

      {!onRequestCancel ? (
        <ConfirmDialog
          open={quickActions.cancelConfirm.isOpen}
          onOpenChange={quickActions.cancelConfirm.setOpen}
          title="Batalkan Booking?"
          description={`Booking "${cancelTarget?.booking_code ?? cancelTarget?.customer_name ?? ""}" akan dibatalkan dan seluruh jadwal armadanya akan dilepas.`}
          isLoading={quickActions.cancelMutation.isPending}
          onConfirm={() => { if (cancelTarget) quickActions.cancelMutation.mutate(cancelTarget.id); }}
        />
      ) : null}
    </>
  );
}
