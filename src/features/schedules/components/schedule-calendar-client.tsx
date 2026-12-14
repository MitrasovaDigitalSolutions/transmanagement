"use client";

import { useEffect } from "react";
import { BookingFormModal } from "@/features/schedules/components/booking-form-modal";
import { ScheduleCalendarContent } from "@/features/schedules/components/schedule-calendar-content";
import { BookingDetailSheet } from "@/features/schedules/components/booking-detail-sheet";
import { ScheduleToolbar } from "@/features/schedules/components/schedule-toolbar";
import { useScheduleCalendar } from "@/features/schedules/hooks/use-schedule-calendar";
import type { Crew, Facility, Schedule, Vehicle } from "@/types/domain.types";
import { shiftMonth } from "@/utils/date";

interface ScheduleCalendarClientProps {
  initialYm: string;
  initialVehicleId: string;
  initialSchedules: Schedule[];
  vehicles: Vehicle[];
  drivers: Crew[];
  kondekturs: Crew[];
  facilities?: Facility[];
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function ScheduleCalendarClient({
  initialYm,
  initialVehicleId,
  initialSchedules,
  vehicles,
  drivers,
  kondekturs,
  facilities = [],
}: ScheduleCalendarClientProps): React.JSX.Element {
  const cal = useScheduleCalendar({
    initialYm,
    initialVehicleId,
    initialSchedules,
    vehicles,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (cal.formOpen || cal.detailOpen || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      if (isEditableTarget(e.target)) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        cal.handleMonthChange(shiftMonth(cal.ym, -1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        cal.handleMonthChange(shiftMonth(cal.ym, 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [cal]);

  return (
    <div className="space-y-4">
      <ScheduleToolbar
        ym={cal.ym}
        selectedDateYmd={cal.selectedDateYmd}
        onMonthChange={cal.handleMonthChange}
        viewMode={cal.viewMode}
        onViewModeChange={cal.setViewMode}
        selectedVehicleId={cal.selectedVehicleId}
        onVehicleChange={cal.handleVehicleChange}
        vehicleOptions={cal.vehicleOptions}
        selectedTypeId={cal.selectedTypeId}
        onTypeChange={cal.setSelectedTypeId}
        typeOptions={cal.typeOptions}
        selectedStatus={cal.selectedStatus}
        onStatusChange={cal.setSelectedStatus}
        hasActiveFilters={cal.hasActiveFilters}
        isFetching={cal.isFetching && !cal.isLoading}
        onResetFilters={cal.handleResetFilters}
        canCreate={cal.canCreate}
        onQuickCreate={() => {
          cal.handleOpenCreate(cal.numericVehicleId, cal.selectedDateYmd);
        }}
      />

      <ScheduleCalendarContent
        isError={cal.isError}
        isLoading={cal.isLoading}
        errorMessage={cal.errorMessage}
        onRetry={cal.refetch}
        viewMode={cal.viewMode}
        ym={cal.ym}
        onMonthChange={cal.handleMonthChange}
        days={cal.days}
        visibleSchedules={cal.visibleSchedules}
        schedulesByDate={cal.schedulesByDate}
        numericVehicleId={cal.numericVehicleId}
        activeVehicles={cal.activeVehicles}
        selectedDateYmd={cal.selectedDateYmd}
        onSelectDay={cal.setSelectedDateYmd}
        canCreate={cal.canCreate}
        onOpenSchedule={cal.handleOpenSchedule}
        onOpenCreate={cal.handleOpenCreate}
      />

      <BookingFormModal
        open={cal.formOpen}
        onOpenChange={cal.setFormOpen}
        booking={cal.activeSchedule?.bookingDetail ?? null}
        defaultVehicleId={cal.modalVehicleId}
        defaultDate={cal.modalDateYmd}
        vehicles={vehicles}
        drivers={drivers}
        kondekturs={kondekturs}
        facilities={facilities}
      />

      <BookingDetailSheet
        open={cal.detailOpen}
        onOpenChange={cal.setDetailOpen}
        schedule={cal.activeSchedule}
        vehicle={vehicles.find((v) => v.id === cal.modalVehicleId) ?? null}
        dateYmd={cal.modalDateYmd}
        canUpdate={cal.canUpdate}
        onEdit={() => {
          cal.setFormOpen(true);
        }}
        onActionSuccess={cal.refetch}
      />
    </div>
  );
}
