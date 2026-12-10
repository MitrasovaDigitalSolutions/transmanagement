"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { DashboardAttentionPanel } from "@/features/dashboard/components/dashboard-attention-panel";
import { DashboardTodayPanel } from "@/features/dashboard/components/dashboard-today-panel";
import { DashboardWeekPanel } from "@/features/dashboard/components/dashboard-week-panel";
import type { DashboardSummary } from "@/features/dashboard/repositories/dashboard.repository";
import { fetchScheduleLookupsAction } from "@/features/schedules/actions/schedules.actions";
import { BookingDetailSheet } from "@/features/schedules/components/booking-detail-sheet";
import { BookingFormModal } from "@/features/schedules/components/booking-form-modal";
import { useBookingQuickActions } from "@/features/schedules/hooks/use-booking-quick-actions";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Booking } from "@/types/domain.types";
import { todayJakarta } from "@/utils/date";

interface DashboardClientProps {
  summary: DashboardSummary;
}

export function DashboardClient({
  summary,
}: DashboardClientProps): React.JSX.Element {
  const { can } = useAuth();
  const canUpdateBooking = can("bookings.update");
  const canDeleteBooking = can("bookings.delete");

  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const quickActions = useBookingQuickActions();

  const { data: lookups } = useQuery({
    queryKey: queryKeys.schedules.lookups,
    queryFn: async () => {
      const res = await fetchScheduleLookupsAction();
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
    enabled: Boolean(editingBooking),
    staleTime: 60_000,
  });

  return (
    <>
      <DashboardAttentionPanel
        urgentUnpaid={summary.urgentUnpaidBookings}
        missingDriver={summary.missingDriverBookings}
        documents={summary.expiringDocuments}
        sims={summary.expiringSims}
        canUpdateBooking={canUpdateBooking}
        onOpenBooking={setDetailBooking}
        onEditBooking={setEditingBooking}
        onSettleBooking={quickActions.settleConfirm.requestDelete}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <DashboardTodayPanel
          todayBookings={summary.todayBookings}
          hasError={summary.errors.bookings}
          onOpenBooking={setDetailBooking}
        />
        <DashboardWeekPanel
          todayYmd={summary.todayYmd}
          upcomingBookings={summary.upcomingBookings}
          hasError={summary.errors.bookings}
          onOpenBooking={setDetailBooking}
        />
      </div>

      <BookingDetailSheet
        open={Boolean(detailBooking)}
        onOpenChange={(open) => {
          if (!open) setDetailBooking(null);
        }}
        booking={detailBooking}
        canUpdate={canUpdateBooking}
        canDelete={canDeleteBooking}
        onEdit={(b) => {
          setDetailBooking(null);
          setEditingBooking(b);
        }}
        onRequestSettle={quickActions.settleConfirm.requestDelete}
        onRequestCancel={quickActions.cancelConfirm.requestDelete}
      />

      <BookingFormModal
        open={Boolean(editingBooking)}
        onOpenChange={(open) => {
          if (!open) setEditingBooking(null);
        }}
        booking={editingBooking}
        defaultVehicleId={null}
        defaultDate={todayJakarta()}
        vehicles={lookups?.vehicles ?? []}
        drivers={lookups?.drivers ?? []}
        kondekturs={lookups?.kondekturs ?? []}
        facilities={lookups?.facilities ?? []}
      />

      <ConfirmDialog
        open={quickActions.settleConfirm.isOpen}
        onOpenChange={quickActions.settleConfirm.setOpen}
        title="Tandai Booking Lunas?"
        description={`Booking "${quickActions.settleConfirm.target?.booking_code ?? quickActions.settleConfirm.target?.customer_name ?? ""}" akan dilunasi. DP tetap tercatat terpisah dan pelunasan dihitung dari sisa tagihan.`}
        confirmLabel="Ya, Tandai Lunas"
        isLoading={quickActions.settleMutation.isPending}
        onConfirm={() => {
          if (quickActions.settleConfirm.target) {
            quickActions.settleMutation.mutate(quickActions.settleConfirm.target.id);
          }
        }}
      />

      <ConfirmDialog
        open={quickActions.cancelConfirm.isOpen}
        onOpenChange={quickActions.cancelConfirm.setOpen}
        title="Batalkan Booking?"
        description={`Booking "${quickActions.cancelConfirm.target?.booking_code ?? quickActions.cancelConfirm.target?.customer_name ?? ""}" akan dibatalkan dan seluruh jadwal armadanya akan dilepas.`}
        isLoading={quickActions.cancelMutation.isPending}
        onConfirm={() => {
          if (quickActions.cancelConfirm.target) {
            quickActions.cancelMutation.mutate(quickActions.cancelConfirm.target.id);
          }
        }}
      />
    </>
  );
}
