"use client";

import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import type { Booking } from "@/types/domain.types";

interface BookingActionDialogsProps {
  cancelTarget: Booking | null;
  cancelOpen: boolean;
  onCancelOpenChange: (open: boolean) => void;
  isCancelling: boolean;
  onConfirmCancel: (id: number) => void;
  settleTarget: Booking | null;
  settleOpen: boolean;
  onSettleOpenChange: (open: boolean) => void;
  isSettling: boolean;
  onConfirmSettle: (id: number) => void;
  bulkCount: number;
  bulkOpen: boolean;
  onBulkOpenChange: (open: boolean) => void;
  isBulkSettling: boolean;
  onConfirmBulkSettle: () => void;
}

export function BookingActionDialogs({
  cancelTarget,
  cancelOpen,
  onCancelOpenChange,
  isCancelling,
  onConfirmCancel,
  settleTarget,
  settleOpen,
  onSettleOpenChange,
  isSettling,
  onConfirmSettle,
  bulkCount,
  bulkOpen,
  onBulkOpenChange,
  isBulkSettling,
  onConfirmBulkSettle,
}: BookingActionDialogsProps): React.JSX.Element {
  return (
    <>
      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={onCancelOpenChange}
        title="Batalkan Booking?"
        description={`Booking "${cancelTarget?.booking_code ?? cancelTarget?.customer_name ?? ""}" akan dibatalkan dan seluruh jadwal armadanya akan dilepas.`}
        isLoading={isCancelling}
        onConfirm={() => {
          if (cancelTarget) onConfirmCancel(cancelTarget.id);
        }}
      />

      <ConfirmDialog
        open={settleOpen}
        onOpenChange={onSettleOpenChange}
        title="Tandai Booking Lunas?"
        description={`Booking "${settleTarget?.booking_code ?? settleTarget?.customer_name ?? ""}" akan dilunasi. DP tetap tercatat terpisah dan pelunasan dihitung dari sisa tagihan.`}
        confirmLabel="Ya, Tandai Lunas"
        isLoading={isSettling}
        onConfirm={() => {
          if (settleTarget) onConfirmSettle(settleTarget.id);
        }}
      />

      <ConfirmDialog
        open={bulkOpen}
        onOpenChange={onBulkOpenChange}
        title={`Tandai Lunas ${bulkCount} Booking?`}
        description="Semua booking yang dipilih akan ditandai lunas secara atomik. Booking yang sudah lunas akan dilewati."
        confirmLabel="Ya, Lunasi Semua"
        isLoading={isBulkSettling}
        onConfirm={onConfirmBulkSettle}
      />
    </>
  );
}
