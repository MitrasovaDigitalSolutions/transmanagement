"use client";

import { CheckCircle2, Plus } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import type { OptionItem } from "@/components/ui/input-option";
import { BookingActionDialogs } from "@/features/schedules/components/booking-action-dialogs";
import { buildBookingColumns } from "@/features/schedules/components/booking-columns";
import { BookingDesktopFilters } from "@/features/schedules/components/booking-desktop-filters";
import { BookingDetailDialog } from "@/features/schedules/components/booking-detail-dialog";
import { BookingFormModal } from "@/features/schedules/components/booking-form-modal";
import { BookingMobileCards } from "@/features/schedules/components/booking-mobile-cards";
import { BookingMobileFilters } from "@/features/schedules/components/booking-mobile-filters";
import { useBookingsList } from "@/features/schedules/hooks/use-bookings-list";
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
  const columns = useMemo(
    () =>
      buildBookingColumns(
        vm.canUpdate
          ? { selectedIds: vm.selectedSet, onToggle: vm.toggleSelect }
          : undefined
      ),
    [vm.canUpdate, vm.selectedSet, vm.toggleSelect]
  );

  return (
    <div className="space-y-4">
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

      {vm.selectedIds.length > 0 && vm.canUpdate ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs">
          <span className="font-bold text-emerald-800 dark:text-emerald-200">
            {vm.selectedIds.length} booking dipilih untuk dilunasi
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => { vm.setSelectedIds([]); }} className="h-8 rounded-xl text-xs">
              Batal
            </Button>
            <Button type="button" size="sm" onClick={() => { vm.setConfirmBulkSettle(true); }} className="h-8 gap-1.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700">
              <CheckCircle2 className="size-3.5" />
              <span>Tandai Lunas ({vm.selectedIds.length})</span>
            </Button>
          </div>
        </div>
      ) : null}

      <BookingMobileCards bookings={bookings} onSelect={vm.openDetail} />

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

      <BookingDetailDialog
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
        onOpenChange={(nextOpen) => { vm.setFormOpen(nextOpen); if (!nextOpen) vm.router.refresh(); }}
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
    </div>
  );
}
