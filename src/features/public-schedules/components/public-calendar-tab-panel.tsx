"use client";

import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PublicCalendarDayDetail } from "@/features/public-schedules/components/public-calendar-day-detail";
import { PublicCalendarToolbar } from "@/features/public-schedules/components/public-calendar-toolbar";
import { PublicMonthCalendarGrid } from "@/features/public-schedules/components/public-month-calendar-grid";
import type { UsePublicScheduleResult } from "@/features/public-schedules/hooks/use-public-schedule";
import type { PublicVehicle } from "@/types/domain.types";

interface PublicCalendarTabPanelProps {
  vm: UsePublicScheduleResult;
  companyName: string;
  companyPhone: string | null;
  onOpenGallery: (vehicle: PublicVehicle) => void;
}

export function PublicCalendarTabPanel({
  vm,
  companyName,
  companyPhone,
  onOpenGallery,
}: PublicCalendarTabPanelProps): React.JSX.Element {
  const dayBusySchedules = vm.busyByDate[vm.selectedDateYmd] ?? [];

  return (
    <div className="space-y-4">
      <PublicCalendarToolbar
        ym={vm.ym}
        onMonthChange={vm.handleMonthChange}
        vehicleId={vm.vehicleId}
        onVehicleChange={vm.handleVehicleChange}
        vehicleOptions={vm.vehicleOptions}
        hasActiveFilters={vm.hasActiveFilters}
        onResetFilters={vm.handleResetFilters}
      />

      {vm.isLoading ? (
        <div className="space-y-3" aria-label="Memuat kalender ketersediaan">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
          <div className="grid gap-2 sm:grid-cols-2">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
        </div>
      ) : null}

      {vm.isError ? (
        <ErrorState
          message={vm.errorMessage ?? "Gagal memuat kalender ketersediaan."}
          onRetry={vm.refetch}
        />
      ) : null}

      {!vm.isLoading && !vm.isError ? (
        <>
          <PublicMonthCalendarGrid
            days={vm.days}
            busyByDate={vm.busyByDate}
            vehicles={vm.filteredVehicles}
            selectedVehicleId={vm.numericVehicleId}
            selectedDateYmd={vm.selectedDateYmd}
            todayYmd={vm.todayYmd}
            onSelectDay={vm.setSelectedDateYmd}
          />
          <PublicCalendarDayDetail
            selectedDateYmd={vm.selectedDateYmd}
            vehicles={vm.filteredVehicles}
            dayBusySchedules={dayBusySchedules}
            showCrew={vm.showCrew}
            companyName={companyName}
            companyPhone={companyPhone}
            onCheckRangeFromDate={vm.handleCheckRangeFromDate}
            onOpenGallery={onOpenGallery}
          />
        </>
      ) : null}
    </div>
  );
}
