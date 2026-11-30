"use client";

import { useSwipeMonth } from "@/features/schedules/hooks/use-swipe-month";
import { getDaySummary } from "@/features/schedules/utils/schedule-helpers";
import { cn } from "@/lib/utils";
import type { Schedule } from "@/types/domain.types";
import { shiftMonth, type CalendarGridDay } from "@/utils/date";

interface MonthCalendarMobileProps {
  ym: string;
  onMonthChange: (nextYm: string) => void;
  days: CalendarGridDay[];
  schedulesByDate: Record<string, Schedule[]>;
  totalActiveVehicles: number;
  selectedDateYmd: string;
  onSelectDay: (ymd: string) => void;
}

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function getMobileCellToneClass(
  isSelected: boolean,
  isToday: boolean,
  isFullBooked: boolean,
  hasActivity: boolean
): string {
  if (isSelected) return "bg-primary text-primary-foreground shadow-xs";
  if (isFullBooked) {
    return "bg-rose-500/15 text-rose-700 ring-1 ring-rose-500/50 dark:text-rose-300";
  }
  if (hasActivity) {
    return "bg-amber-500/12 text-amber-800 dark:text-amber-300";
  }
  if (isToday) return "border border-primary/50 text-primary";
  return "hover:bg-muted";
}

function getMobileDotClass(
  isSelected: boolean,
  isFullBooked: boolean,
  hasActivity: boolean,
  totalActiveVehicles: number
): string | null {
  if (isFullBooked) return isSelected ? "bg-rose-200" : "bg-rose-500";
  if (hasActivity) return isSelected ? "bg-amber-200" : "bg-amber-500";
  if (totalActiveVehicles > 0) {
    return isSelected ? "bg-emerald-200" : "bg-emerald-500";
  }
  return null;
}

export function MonthCalendarMobile({
  ym,
  onMonthChange,
  days,
  schedulesByDate,
  totalActiveVehicles,
  selectedDateYmd,
  onSelectDay,
}: MonthCalendarMobileProps): React.JSX.Element {
  const swipeHandlers = useSwipeMonth(
    () => {
      onMonthChange(shiftMonth(ym, -1));
    },
    () => {
      onMonthChange(shiftMonth(ym, 1));
    }
  );

  return (
    <div
      {...swipeHandlers}
      className="touch-pan-y rounded-2xl border border-border bg-card p-3 shadow-2xs md:hidden"
    >
      <div className="mb-1.5 grid grid-cols-7 text-center">
        {WEEKDAYS.map((d) => (
          <span
            key={d}
            className="py-1 text-[10px] font-bold text-muted-foreground uppercase"
          >
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const daySchedules = schedulesByDate[day.ymd] ?? [];
          const summary = getDaySummary(daySchedules, totalActiveVehicles);
          const isSelected = selectedDateYmd === day.ymd;
          const hasActivity =
            summary.booked > 0 || summary.maintenance > 0 || summary.off > 0;
          const dotClass = getMobileDotClass(
            isSelected,
            summary.isFullBooked,
            hasActivity,
            totalActiveVehicles
          );

          return (
            <button
              key={day.ymd}
              type="button"
              onClick={() => {
                onSelectDay(day.ymd);
              }}
              className={cn(
                "flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-xs font-bold transition-colors",
                !day.inCurrentMonth && "opacity-35",
                getMobileCellToneClass(
                  isSelected,
                  day.isToday,
                  summary.isFullBooked,
                  hasActivity
                )
              )}
            >
              <span className="leading-none tabular-nums">{day.dayNumber}</span>
              <span className="flex h-1.5 items-center gap-0.5">
                {dotClass ? (
                  <span className={cn("size-1.5 rounded-full", dotClass)} />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-center text-[10px] text-muted-foreground">
        Geser kalender kiri/kanan untuk pindah bulan · Ketuk tanggal untuk detail
      </p>
    </div>
  );
}
