"use client";

import { DesktopDayCell } from "@/features/schedules/components/desktop-day-cell";
import type { Schedule } from "@/types/domain.types";
import type { CalendarGridDay } from "@/utils/date";

interface MonthCalendarDesktopProps {
  days: CalendarGridDay[];
  schedulesByDate: Record<string, Schedule[]>;
  selectedVehicleId: number | null;
  totalActiveVehicles: number;
  selectedDateYmd: string;
  canEdit: boolean;
  onSelectDay: (ymd: string) => void;
  onClickSchedule: (schedule: Schedule) => void;
  onClickCreateOnDay: (ymd: string) => void;
}

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function MonthCalendarDesktop({
  days,
  schedulesByDate,
  selectedVehicleId,
  totalActiveVehicles,
  selectedDateYmd,
  canEdit,
  onSelectDay,
  onClickSchedule,
  onClickCreateOnDay,
}: MonthCalendarDesktopProps): React.JSX.Element {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-2xs md:block">
      <div className="grid grid-cols-7 border-b border-border bg-muted/60">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-2.5 text-center text-[11px] font-bold tracking-wider text-muted-foreground uppercase"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 divide-x divide-y divide-border/70">
        {days.map((day) => (
          <DesktopDayCell
            key={day.ymd}
            day={day}
            daySchedules={schedulesByDate[day.ymd] ?? []}
            selectedVehicleId={selectedVehicleId}
            totalActiveVehicles={totalActiveVehicles}
            isSelected={selectedDateYmd === day.ymd}
            canEdit={canEdit}
            onSelectDay={onSelectDay}
            onClickSchedule={onClickSchedule}
            onClickCreateOnDay={onClickCreateOnDay}
          />
        ))}
      </div>
    </div>
  );
}
