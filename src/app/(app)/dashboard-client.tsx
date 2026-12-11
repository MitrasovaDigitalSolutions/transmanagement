"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { PageHeader } from "@/components/layout/page-header";
import { DashboardAnalyticsSection } from "@/features/dashboard/components/dashboard-analytics-section";
import { DashboardAttentionPanel } from "@/features/dashboard/components/dashboard-attention-panel";
import { DashboardCockpitKpiStrip } from "@/features/dashboard/components/dashboard-cockpit-kpi-strip";
import {
  DashboardOperationsPanel,
  type OperationsTab,
} from "@/features/dashboard/components/dashboard-operations-panel";
import { DashboardTodayPanel } from "@/features/dashboard/components/dashboard-today-panel";
import { DashboardWeekPanel } from "@/features/dashboard/components/dashboard-week-panel";
import { QuickActionsBar } from "@/features/dashboard/components/quick-actions-bar";
import type { DashboardSummary } from "@/features/dashboard/repositories/dashboard.repository";
import { fetchScheduleLookupsAction } from "@/features/schedules/actions/schedules.actions";
import { BookingDetailSheet } from "@/features/schedules/components/booking-detail-sheet";
import { BookingFormModal } from "@/features/schedules/components/booking-form-modal";
import { QuickAddScheduleButton } from "@/features/schedules/components/quick-add-schedule-button";
import { useBookingQuickActions } from "@/features/schedules/hooks/use-booking-quick-actions";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Booking } from "@/types/domain.types";
import { todayJakarta } from "@/utils/date";

interface DashboardClientProps {
  userName: string;
  summary: DashboardSummary;
  canViewAnalytics: boolean;
}

function renderLegacyDashboardBody(params: {
  userName: string;
  summary: DashboardSummary;
  readyCount: number;
  totalCount: number;
  recordedCount: number;
  attentionCount: number;
  canUpdateBooking: boolean;
  onFocusAttention: () => void;
  onOpenBooking: (b: Booking) => void;
  onEditBooking: (b: Booking) => void;
  onSettleBooking: (b: Booking) => void;
}): React.JSX.Element {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Dashboard Operasional"
        description={`Selamat datang, ${params.userName}. ${params.summary.totalVehicles ?? 0} armada · ${params.summary.totalCrews ?? 0} crew terdaftar.`}
        action={<QuickActionsBar primaryAction={<QuickAddScheduleButton />} />}
      />
      <DashboardCockpitKpiStrip
        readyCount={params.readyCount}
        totalCount={params.totalCount}
        recordedCount={params.recordedCount}
        todayBookingsCount={params.summary.todayBookings.length}
        upcomingBookingsCount={params.summary.upcomingBookings.length}
        unpaidCount={params.summary.unpaidBookingsCount}
        totalRemainingAmount={params.summary.totalRemainingAmount}
        attentionCount={params.attentionCount}
        onFocusAttention={params.onFocusAttention}
      />
      <DashboardAttentionPanel
        urgentUnpaid={params.summary.urgentUnpaidBookings}
        missingDriver={params.summary.missingDriverBookings}
        documents={params.summary.expiringDocuments}
        sims={params.summary.expiringSims}
        canUpdateBooking={params.canUpdateBooking}
        onOpenBooking={params.onOpenBooking}
        onEditBooking={params.onEditBooking}
        onSettleBooking={params.onSettleBooking}
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <DashboardTodayPanel
          todayBookings={params.summary.todayBookings}
          hasError={params.summary.errors.bookings}
          onOpenBooking={params.onOpenBooking}
        />
        <DashboardWeekPanel
          todayYmd={params.summary.todayYmd}
          upcomingBookings={params.summary.upcomingBookings}
          hasError={params.summary.errors.bookings}
          onOpenBooking={params.onOpenBooking}
        />
      </div>
    </div>
  );
}

export function DashboardClient({
  userName,
  summary,
  canViewAnalytics,
}: DashboardClientProps): React.JSX.Element {
  const { can } = useAuth();
  const canUpdateBooking = can("bookings.update");
  const canDeleteBooking = can("bookings.delete");

  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [opsTab, setOpsTab] = useState<OperationsTab>("today");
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

  const readyCount = summary.dailyMeta?.ready ?? 0;
  const totalCount = summary.dailyMeta?.total ?? 0;
  const recordedCount = summary.dailyMeta?.recorded ?? 0;
  const attentionCount =
    summary.urgentUnpaidBookings.length +
    summary.missingDriverBookings.length +
    summary.expiringDocuments.length +
    summary.expiringSims.length;

  const operationsRail = (
    <DashboardOperationsPanel
      activeTab={opsTab}
      onTabChange={setOpsTab}
      todayYmd={summary.todayYmd}
      todayBookings={summary.todayBookings}
      upcomingBookings={summary.upcomingBookings}
      urgentUnpaid={summary.urgentUnpaidBookings}
      missingDriver={summary.missingDriverBookings}
      documents={summary.expiringDocuments}
      sims={summary.expiringSims}
      hasBookingError={summary.errors.bookings}
      canUpdateBooking={canUpdateBooking}
      onOpenBooking={setDetailBooking}
      onEditBooking={setEditingBooking}
      onSettleBooking={quickActions.settleConfirm.requestDelete}
    />
  );

  return (
    <>
      {canViewAnalytics ? (
        <DashboardAnalyticsSection
          initialAnalytics={summary.analytics}
          hasInitialError={summary.errors.analytics}
          subtitleText={`${userName} · ${readyCount}/${totalCount} armada siap · ${summary.totalCrews ?? 0} crew`}
          topActionSlot={<QuickAddScheduleButton compactOnMobile className="h-8 w-auto shrink-0 px-2.5 text-[11px] sm:h-9 sm:px-3.5 sm:text-xs" />}
          operationsSlot={operationsRail}
          kpiSlot={(kpi) => (
            <DashboardCockpitKpiStrip
              readyCount={readyCount}
              totalCount={totalCount}
              recordedCount={recordedCount}
              todayBookingsCount={summary.todayBookings.length}
              upcomingBookingsCount={summary.upcomingBookings.length}
              unpaidCount={summary.unpaidBookingsCount}
              totalRemainingAmount={summary.totalRemainingAmount}
              attentionCount={attentionCount}
              analyticsKpi={kpi}
              onFocusAttention={() => { setOpsTab("attention"); }}
            />
          )}
        />
      ) : (
        renderLegacyDashboardBody({
          userName,
          summary,
          readyCount,
          totalCount,
          recordedCount,
          attentionCount,
          canUpdateBooking,
          onFocusAttention: () => { setOpsTab("attention"); },
          onOpenBooking: setDetailBooking,
          onEditBooking: setEditingBooking,
          onSettleBooking: quickActions.settleConfirm.requestDelete,
        })
      )}

      <BookingDetailSheet
        open={Boolean(detailBooking)}
        onOpenChange={(open) => { if (!open) setDetailBooking(null); }}
        booking={detailBooking}
        canUpdate={canUpdateBooking}
        canDelete={canDeleteBooking}
        onEdit={(b) => { setDetailBooking(null); setEditingBooking(b); }}
        onRequestSettle={quickActions.settleConfirm.requestDelete}
        onRequestCancel={quickActions.cancelConfirm.requestDelete}
      />

      <BookingFormModal
        open={Boolean(editingBooking)}
        onOpenChange={(open) => { if (!open) setEditingBooking(null); }}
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
