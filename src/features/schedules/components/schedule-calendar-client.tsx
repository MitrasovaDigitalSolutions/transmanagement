"use client";

import { ScheduleCalendarContent } from "@/features/schedules/components/schedule-calendar-content";
import { ScheduleDetailSheet } from "@/features/schedules/components/schedule-detail-sheet";
import { ScheduleFormModal } from "@/features/schedules/components/schedule-form-modal";
import { ScheduleToolbar } from "@/features/schedules/components/schedule-toolbar";
import { useScheduleCalendar } from "@/features/schedules/hooks/use-schedule-calendar";
import type { Crew, Schedule, Vehicle } from "@/types/domain.types";

interface ScheduleCalendarClientProps {
  initialYm: string;
  initialVehicleId: string;
  initialSchedules: Schedule[];
  vehicles: Vehicle[];
  drivers: Crew[];
  kondekturs: Crew[];
}

export function ScheduleCalendarClient({
  initialYm,
  initialVehicleId,
  initialSchedules,
  vehicles,
  drivers,
  kondekturs,
}: ScheduleCalendarClientProps): React.JSX.Element {
  const cal = useScheduleCalendar({
    initialYm,
    initialVehicleId,
    initialSchedules,
    vehicles,
  });

  return (
    <div className="space-y-4">
      <ScheduleToolbar
        ym={cal.ym}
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
        canCreate={cal.canCreate}
        onQuickCreate={() => {
          cal.handleOpenCreate(cal.numericVehicleId, cal.selectedDateYmd);
        }}
      />

      <ScheduleCalendarContent
        isError={cal.isError}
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

      <ScheduleFormModal
        open={cal.formOpen}
        onOpenChange={cal.setFormOpen}
        schedule={cal.activeSchedule}
        defaultVehicleId={cal.modalVehicleId}
        defaultDate={cal.modalDateYmd}
        lockVehicle={Boolean(cal.activeSchedule) || Boolean(cal.modalVehicleId)}
        vehicles={vehicles}
        drivers={drivers}
        kondekturs={kondekturs}
      />

      <ScheduleDetailSheet
        open={cal.detailOpen}
        onOpenChange={cal.setDetailOpen}
        schedule={cal.activeSchedule}
        vehicle={vehicles.find((v) => v.id === cal.modalVehicleId) ?? null}
        dateYmd={cal.modalDateYmd}
        canEdit={cal.canUpdate}
        onRequestEdit={() => {
          cal.setFormOpen(true);
        }}
      />
    </div>
  );
}
