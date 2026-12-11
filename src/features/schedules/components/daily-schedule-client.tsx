"use client";

import { CheckCircle2 } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingFormModal } from "@/features/schedules/components/booking-form-modal";
import { DailyReadyGrid } from "@/features/schedules/components/daily-ready-grid";
import { DailyScheduleTable } from "@/features/schedules/components/daily-schedule-table";
import { DailyScheduleToolbar } from "@/features/schedules/components/daily-schedule-toolbar";
import { DailyVehicleCard } from "@/features/schedules/components/daily-vehicle-card";
import { BookingDetailSheet } from "@/features/schedules/components/booking-detail-sheet";
import { useDailySchedule } from "@/features/schedules/hooks/use-daily-schedule";
import type {
  Crew,
  DailyScheduleItem,
  DailyScheduleMeta,
  Facility,
} from "@/types/domain.types";

interface DailyScheduleClientProps {
  initialDate: string;
  initialData: { data: DailyScheduleItem[]; meta: DailyScheduleMeta };
  drivers: Crew[];
  kondekturs: Crew[];
  facilities?: Facility[];
}

export function DailyScheduleClient({
  initialDate,
  initialData,
  drivers,
  kondekturs,
  facilities = [],
}: DailyScheduleClientProps): React.JSX.Element {
  const vm = useDailySchedule({ initialDate, initialData });

  const hasInUse = vm.active.some(
    (item) => item.status === "booked" || item.status === "in_use"
  );
  const showActiveSection = vm.statusFilter !== "ready";
  const showReadySection =
    (vm.statusFilter === "" || vm.statusFilter === "ready") &&
    vm.ready.length > 0;

  return (
    <div className="space-y-4">
      <DailyScheduleToolbar
        date={vm.date}
        onDateChange={vm.handleDateChange}
        search={vm.search}
        onSearchChange={vm.setSearch}
        statusFilter={vm.statusFilter}
        onStatusChange={vm.setStatusFilter}
        typeFilter={vm.typeFilter}
        onTypeChange={vm.setTypeFilter}
        typeOptions={vm.typeOptions}
        hasActiveFilters={vm.hasActiveFilters}
        onResetFilters={vm.handleResetFilters}
        canCreate={vm.canCreate}
        onQuickCreate={vm.handleQuickCreate}
      />

      {vm.isLoading ? (
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Memuat jadwal armada">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : null}

      {vm.isError ? (
        <ErrorState
          message={vm.errorMessage ?? "Gagal memuat jadwal harian."}
          onRetry={vm.refetch}
        />
      ) : null}

      {!vm.isLoading && !vm.isError && vm.filteredItems.length === 0 ? (
        <EmptyState
          title="Tidak ada kendaraan"
          description="Tidak ada unit armada yang sesuai dengan filter."
          actionLabel={vm.hasActiveFilters ? "Reset Filter" : undefined}
          onAction={vm.hasActiveFilters ? vm.handleResetFilters : undefined}
        />
      ) : null}

      {!vm.isLoading && !vm.isError && vm.filteredItems.length > 0 ? (
        <div className="space-y-5">
          {showActiveSection && vm.active.length > 0 ? (
            <section className="space-y-2.5">
              <div className="flex items-center gap-2">
                {hasInUse ? (
                  <span className="size-2 animate-pulse rounded-full bg-blue-500" />
                ) : null}
                <h2 className="text-xs font-extrabold tracking-wide text-foreground uppercase">
                  Jadwal Berangkat & Terbooking
                </h2>
                <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[11px] font-bold text-blue-700 tabular-nums dark:text-blue-300">
                  {vm.active.length} unit
                </span>
              </div>
              <div className="space-y-2.5 md:hidden">
                {vm.active.map((item) => (
                  <DailyVehicleCard
                    key={item.vehicle.id}
                    item={item}
                    onClick={() => {
                      vm.handleItemClick(item);
                    }}
                  />
                ))}
              </div>
              <div className="hidden md:block">
                <DailyScheduleTable
                  items={vm.active}
                  onSelect={vm.handleItemClick}
                />
              </div>
            </section>
          ) : null}

          {showActiveSection &&
            vm.active.length === 0 &&
            !vm.hasActiveFilters ? (
            <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>
                Belum ada booking pada tanggal ini — semua armada tersedia.
              </span>
            </div>
          ) : null}

          {showReadySection ? (
            <DailyReadyGrid
              items={vm.ready}
              canCreate={vm.canCreate}
              onSelect={vm.handleItemClick}
            />
          ) : null}
        </div>
      ) : null}

      <BookingFormModal
        open={vm.formOpen}
        onOpenChange={vm.setFormOpen}
        booking={vm.selectedSchedule?.bookingDetail ?? null}
        defaultVehicleId={vm.selectedVehicle?.id ?? null}
        defaultDate={vm.date}
        vehicles={vm.allVehicles}
        drivers={drivers}
        kondekturs={kondekturs}
        facilities={facilities}
      />
      <BookingDetailSheet
        open={vm.detailOpen}
        onOpenChange={vm.setDetailOpen}
        schedule={vm.selectedSchedule}
        vehicle={vm.selectedVehicle}
        dateYmd={vm.date}
        canUpdate={vm.canUpdate}
        onEdit={() => {
          vm.setFormOpen(true);
        }}
        onActionSuccess={vm.refetch}
      />
    </div>
  );
}
