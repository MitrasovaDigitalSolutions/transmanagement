"use client";

import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PublicCalendarDayDetail } from "@/features/public-schedules/components/public-calendar-day-detail";
import { PublicCalendarToolbar } from "@/features/public-schedules/components/public-calendar-toolbar";
import { PublicMonthCalendarGrid } from "@/features/public-schedules/components/public-month-calendar-grid";
import type { UsePublicScheduleResult } from "@/features/public-schedules/hooks/use-public-schedule";

interface PublicCalendarTabPanelProps {
  vm: UsePublicScheduleResult;
}

export function PublicCalendarTabPanel({
  vm,
}: PublicCalendarTabPanelProps): React.JSX.Element {
  const dayBusySchedules = vm.busyByDate[vm.selectedDateYmd] ?? [];

  return (
    <div className="space-y-4">
      <PublicCalendarToolbar
        ym={vm.ym}
        onMonthChange={vm.handleMonthChange}
        typeId={vm.typeId}
        onTypeChange={vm.handleTypeChange}
        typeOptions={vm.typeOptions}
        vehicleId={vm.vehicleId}
        onVehicleChange={vm.handleVehicleChange}
        vehicleOptions={vm.vehicleOptions}
        hasActiveFilters={vm.hasActiveFilters}
        onResetFilters={vm.handleResetFilters}
      />

      {vm.isLoading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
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
            onCheckRangeFromDate={vm.handleCheckRangeFromDate}
          />
        </>
      ) : null}
    </div>
  );
}
