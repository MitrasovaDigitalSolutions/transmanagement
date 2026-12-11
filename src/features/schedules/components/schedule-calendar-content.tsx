"use client";

import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { MobileDayAgenda } from "@/features/schedules/components/mobile-day-agenda";
import { MonthCalendarDesktop } from "@/features/schedules/components/month-calendar-desktop";
import { MonthCalendarMobile } from "@/features/schedules/components/month-calendar-mobile";
import { ScheduleAgendaList } from "@/features/schedules/components/schedule-agenda-list";
import type { CalendarViewMode } from "@/features/schedules/components/schedule-toolbar";
import type { Schedule, Vehicle } from "@/types/domain.types";
import type { CalendarGridDay } from "@/utils/date";

interface ScheduleCalendarContentProps {
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  viewMode: CalendarViewMode;
  ym: string;
  onMonthChange: (nextYm: string) => void;
  days: CalendarGridDay[];
  visibleSchedules: Schedule[];
  schedulesByDate: Record<string, Schedule[]>;
  numericVehicleId: number | null;
  activeVehicles: Vehicle[];
  selectedDateYmd: string;
  onSelectDay: (ymd: string) => void;
  canCreate: boolean;
  onOpenSchedule: (schedule: Schedule) => void;
  onOpenCreate: (vehicleId: number | null, ymd: string) => void;
}

export function ScheduleCalendarContent({
  isLoading,
  isError,
  errorMessage,
  onRetry,
  viewMode,
  ym,
  onMonthChange,
  days,
  visibleSchedules,
  schedulesByDate,
  numericVehicleId,
  activeVehicles,
  selectedDateYmd,
  onSelectDay,
  canCreate,
  onOpenSchedule,
  onOpenCreate,
}: ScheduleCalendarContentProps): React.JSX.Element {
  if (isLoading) {
    return (
      <div className="space-y-3" aria-label="Memuat kalender jadwal">
        <Skeleton className="hidden h-[34rem] rounded-2xl md:block" />
        <Skeleton className="h-52 rounded-2xl md:hidden" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        message={errorMessage ?? "Gagal memuat jadwal kalender."}
        onRetry={onRetry}
      />
    );
  }

  if (viewMode === "agenda") {
    return (
      <ScheduleAgendaList
        schedules={visibleSchedules}
        onClickSchedule={onOpenSchedule}
      />
    );
  }

  const selectedDaySchedules = schedulesByDate[selectedDateYmd] ?? [];

  return (
    <div className="space-y-4">
      <MonthCalendarDesktop
        days={days}
        schedulesByDate={schedulesByDate}
        selectedVehicleId={numericVehicleId}
        totalActiveVehicles={activeVehicles.length}
        selectedDateYmd={selectedDateYmd}
        canEdit={canCreate}
        onSelectDay={onSelectDay}
        onClickSchedule={onOpenSchedule}
        onClickCreateOnDay={(ymd) => {
          onOpenCreate(numericVehicleId, ymd);
        }}
      />

      <MonthCalendarMobile
        ym={ym}
        onMonthChange={onMonthChange}
        days={days}
        schedulesByDate={schedulesByDate}
        totalActiveVehicles={activeVehicles.length}
        selectedDateYmd={selectedDateYmd}
        onSelectDay={onSelectDay}
      />

      <div className={numericVehicleId ? "md:hidden" : "block"}>
        <MobileDayAgenda
          selectedDateYmd={selectedDateYmd}
          vehicles={activeVehicles}
          daySchedules={selectedDaySchedules}
          canCreate={canCreate}
          onSelectSchedule={onOpenSchedule}
          onCreateForVehicle={onOpenCreate}
        />
      </div>
    </div>
  );
}
