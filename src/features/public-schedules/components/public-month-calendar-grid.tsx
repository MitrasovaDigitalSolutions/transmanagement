"use client";

import { PublicMonthDayCell } from "@/features/public-schedules/components/public-month-day-cell";
import type { PublicScheduleItem, PublicVehicle } from "@/types/domain.types";
import type { CalendarGridDay } from "@/utils/date";

interface PublicMonthCalendarGridProps {
  days: CalendarGridDay[];
  busyByDate: Record<string, PublicScheduleItem[]>;
  vehicles: PublicVehicle[];
  selectedVehicleId: number | null;
  selectedDateYmd: string;
  todayYmd: string;
  onSelectDay: (ymd: string) => void;
}

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function PublicMonthCalendarGrid({
  days,
  busyByDate,
  vehicles,
  selectedVehicleId,
  selectedDateYmd,
  todayYmd,
  onSelectDay,
}: PublicMonthCalendarGridProps): React.JSX.Element {
  const visibleVehicleIds = new Set(vehicles.map((v) => v.id));

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
      <div className="grid grid-cols-7 border-b border-border bg-muted/60">
        {WEEKDAYS.map((label) => (
          <div
            key={label}
            className="py-2 text-center text-[11px] font-bold tracking-wider text-muted-foreground uppercase"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 divide-x divide-y divide-border/70">
        {days.map((day) => {
          const daySchedules = (busyByDate[day.ymd] ?? []).filter((s) =>
            visibleVehicleIds.has(s.vehicle.id)
          );
          return (
            <PublicMonthDayCell
              key={day.ymd}
              day={day}
              dayBusySchedules={daySchedules}
              totalVehicles={vehicles.length}
              selectedVehicleId={selectedVehicleId}
              isSelected={selectedDateYmd === day.ymd}
              isPast={day.ymd < todayYmd}
              onSelectDay={onSelectDay}
            />
          );
        })}
      </div>
    </div>
  );
}
