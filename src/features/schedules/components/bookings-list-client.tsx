"use client";

import { Plus, RotateCcw } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import type { OptionItem } from "@/components/ui/input-option";
import { BookingActionDialogs } from "@/features/schedules/components/booking-action-dialogs";
import { BookingBulkFloatingBar } from "@/features/schedules/components/booking-bulk-floating-bar";
import { buildBookingColumns } from "@/features/schedules/components/booking-columns";
import { BookingDesktopFilters } from "@/features/schedules/components/booking-desktop-filters";
import { BookingDetailSheet } from "@/features/schedules/components/booking-detail-sheet";
import { BookingFormModal } from "@/features/schedules/components/booking-form-modal";
import { BookingMobileFilters } from "@/features/schedules/components/booking-mobile-filters";
import { BookingMobileInfiniteList } from "@/features/schedules/components/booking-mobile-infinite-list";
import { useBookingsList } from "@/features/schedules/hooks/use-bookings-list";
import { useBookingDraftStore } from "@/features/schedules/stores/booking-draft.store";
import { cn } from "@/lib/utils";
import type { Booking, Crew, Facility, Vehicle } from "@/types/domain.types";
import type { PaginationMeta } from "@/types/http.types";
import { todayJakarta } from "@/utils/date";

interface BookingsListClientProps {
  bookings: Booking[];
  meta: PaginationMeta;
  vehicles: Vehicle[];
  crews: Crew[];
  facilities: Facility[];
  initialSearch: string;
  initialStatus: string;
  initialVehicleId: string;
  initialMarketingId: string;
  initialSortKey: string;
}

const STATUS_OPTIONS: OptionItem[] = [
  { value: "", label: "Semua Status" },
  { value: "confirmed", label: "Terkonfirmasi" },
  { value: "cancelled", label: "Dibatalkan" },
];

const SORT_OPTIONS: OptionItem[] = [
  { value: "start_date:desc", label: "Trip Terbaru" },
  { value: "start_date:asc", label: "Trip Terdekat" },
  { value: "created_at:desc", label: "Input Terbaru" },
];

const EMPTY_SUBSCRIBE = (): (() => void) => () => undefined;

function renderDraftBanner(
  onClear: () => void,
  onResume: () => void
): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/25 bg-primary/8 px-3.5 py-2.5 text-xs">
      <span className="font-semibold text-foreground">
        Draft booking belum selesai tersimpan sementara.
      </span>
      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="h-7 gap-1 rounded-lg px-2 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3" />
          <span>Hapus</span>
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onResume}
          className="h-7 rounded-lg px-2.5 text-[11px] font-semibold"
        >
          Lanjutkan Draft
        </Button>
      </div>
    </div>
  );
}

function renderBookingsModals(params: {
  vm: ReturnType<typeof useBookingsList>;
  vehicles: Vehicle[];
  crews: Crew[];
  facilities: Facility[];
}): React.JSX.Element {
  const { vm, vehicles, crews, facilities } = params;
  return (
    <>
      <BookingDetailSheet
        open={vm.detailOpen}
        onOpenChange={vm.setDetailOpen}
        booking={vm.detailBooking}
        canUpdate={vm.canUpdate}
        canDelete={vm.canDelete}
        onEdit={vm.openEdit}
        onRequestSettle={vm.settleConfirm.requestDelete}
        onRequestCancel={vm.cancelConfirm.requestDelete}
      />

      <BookingFormModal
        open={vm.formOpen}
        onOpenChange={(nextOpen) => {
          vm.setFormOpen(nextOpen);
          if (!nextOpen) vm.router.refresh();
        }}
        booking={vm.editingBooking}
        defaultVehicleId={null}
        defaultDate={todayJakarta()}
        vehicles={vehicles}
        drivers={crews}
        kondekturs={crews}
        facilities={facilities}
      />

      <BookingActionDialogs
        cancelTarget={vm.cancelConfirm.target}
        cancelOpen={vm.cancelConfirm.isOpen}
        onCancelOpenChange={vm.cancelConfirm.setOpen}
        isCancelling={vm.cancelMutation.isPending}
        onConfirmCancel={(id) => { vm.cancelMutation.mutate(id); }}
        settleTarget={vm.settleConfirm.target}
        settleOpen={vm.settleConfirm.isOpen}
        onSettleOpenChange={vm.settleConfirm.setOpen}
        isSettling={vm.settleMutation.isPending}
        onConfirmSettle={(id) => { vm.settleMutation.mutate(id); }}
        bulkCount={vm.selectedIds.length}
        bulkOpen={vm.confirmBulkSettle}
        onBulkOpenChange={vm.setConfirmBulkSettle}
        isBulkSettling={vm.bulkSettleMutation.isPending}
        onConfirmBulkSettle={() => { vm.bulkSettleMutation.mutate(vm.selectedIds); }}
      />
    </>
  );
}

export function BookingsListClient({
  bookings,
  meta,
  vehicles,
  crews,
  facilities,
  initialSearch,
  initialStatus,
  initialVehicleId,
  initialMarketingId,
  initialSortKey,
}: BookingsListClientProps): React.JSX.Element {
  const vm = useBookingsList({ vehicles, crews, initialSearch });
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
  const hasCreateDraft = useBookingDraftStore((s) => Boolean(s.createDraft));
  const clearCreateDraft = useBookingDraftStore((s) => s.clearCreateDraft);
  const showDraftBanner = isClient && vm.canCreate && hasCreateDraft;
  const columns = useMemo(
    () =>
      buildBookingColumns(
        vm.canUpdate
          ? { selectedIds: vm.selectedSet, onToggle: vm.toggleSelect }
          : undefined
      ),
    [vm.canUpdate, vm.selectedSet, vm.toggleSelect]
  );

  const hasSelection = vm.selectedIds.length > 0 && vm.canUpdate;

  return (
    <div className={cn("space-y-4", hasSelection && "pb-16 lg:pb-14")}>
      {showDraftBanner ? renderDraftBanner(clearCreateDraft, vm.openCreate) : null}

      <BookingMobileFilters
        search={vm.searchInput}
        onSearchChange={vm.setSearchInput}
        status={initialStatus}
        onStatusChange={(v) => { vm.updateFilters({ status: v }); }}
        statusOptions={STATUS_OPTIONS}
        sortKey={initialSortKey}
        onSortChange={vm.handleSortChange}
        sortOptions={SORT_OPTIONS}
        canCreate={vm.canCreate}
        onCreate={vm.openCreate}
      />

      <BookingMobileInfiniteList
        bookings={bookings}
        meta={meta}
        initialSearch={initialSearch}
        initialStatus={initialStatus}
        initialVehicleId={initialVehicleId}
        initialMarketingId={initialMarketingId}
        initialSortKey={initialSortKey}
        selectedIds={vm.canUpdate ? vm.selectedSet : undefined}
        onToggleSelect={vm.canUpdate ? vm.toggleSelect : undefined}
        onSelect={vm.openDetail}
      />

      <div className="hidden md:block">
        <DataTable
          columns={columns}
          data={bookings}
          getRowId={(row) => String(row.id)}
          searchValue={vm.searchInput}
          onSearchChange={vm.setSearchInput}
          searchPlaceholder="Cari nama atau nomor telepon customer..."
          filterContent={
            <BookingDesktopFilters
              status={initialStatus}
              onStatusChange={(v) => { vm.updateFilters({ status: v }); }}
              statusOptions={STATUS_OPTIONS}
              vehicleId={initialVehicleId}
              onVehicleChange={(v) => { vm.updateFilters({ vehicle_id: v }); }}
              vehicleOptions={vm.vehicleOptions}
              marketingId={initialMarketingId}
              onMarketingChange={(v) => { vm.updateFilters({ marketing_id: v }); }}
              marketingOptions={vm.marketingOptions}
              sortKey={initialSortKey}
              onSortChange={vm.handleSortChange}
              sortOptions={SORT_OPTIONS}
            />
          }
          toolbarRight={
            vm.canCreate ? (
              <Button type="button" size="sm" onClick={vm.openCreate} className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-semibold shadow-xs">
                <Plus className="size-4" />
                <span>Buat Booking</span>
              </Button>
            ) : null
          }
          serverPagination={{
            page: meta.current_page,
            pageSize: meta.per_page,
            totalItems: meta.total,
            totalPages: meta.last_page,
            onPageChange: (p) => { vm.updateFilters({ page: p }, { resetPage: false }); },
            onPageSizeChange: (size) => { vm.updateFilters({ per_page: size, page: 1 }); },
          }}
          onRowClick={vm.openDetail}
          onView={vm.openDetail}
          emptyTitle="Belum ada data booking"
          emptyDescription="Buat transaksi booking baru atau ubah filter pencarian."
        />
      </div>

      <BookingBulkFloatingBar
        selectedCount={hasSelection ? vm.selectedIds.length : 0}
        onClear={() => { vm.setSelectedIds([]); }}
        onConfirmSettle={() => { vm.setConfirmBulkSettle(true); }}
      />

      {renderBookingsModals({ vm, vehicles, crews, facilities })}
    </div>
  );
}
