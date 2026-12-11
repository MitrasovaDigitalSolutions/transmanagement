"use client";

import { Plus } from "lucide-react";
import { DesktopDayCellBody } from "@/features/schedules/components/desktop-day-cell-body";
import { getDaySummary } from "@/features/schedules/utils/schedule-helpers";
import { sortSchedulesByPriority } from "@/features/schedules/utils/schedule-sorting";
import { cn } from "@/lib/utils";
import type { Schedule } from "@/types/domain.types";
import type { CalendarGridDay } from "@/utils/date";

interface DesktopDayCellProps {
  day: CalendarGridDay;
  daySchedules: Schedule[];
  selectedVehicleId: number | null;
  totalActiveVehicles: number;
  isSelected: boolean;
  canEdit: boolean;
  onSelectDay: (ymd: string) => void;
  onClickSchedule: (schedule: Schedule) => void;
  onClickCreateOnDay: (ymd: string) => void;
}

function getAvailabilityBarClass(availableCount: number, totalCount: number): string {
  if (totalCount === 0) return "bg-muted";
  const availablePct = (availableCount / totalCount) * 100;
  if (availablePct <= 25) return "bg-rose-500";
  if (availablePct < 70) return "bg-amber-500";
  return "bg-emerald-500";
}

function getAvailabilityPillClass(isFullBooked: boolean, usedCount: number): string {
  if (isFullBooked) {
    return "bg-rose-500/15 text-rose-600 dark:text-rose-300";
  }
  if (usedCount > 0) {
    return "bg-amber-500/15 text-amber-700 dark:text-amber-300";
  }
  return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
}

export function DesktopDayCell({
  day,
  daySchedules,
  selectedVehicleId,
  totalActiveVehicles,
  isSelected,
  canEdit,
  onSelectDay,
  onClickSchedule,
  onClickCreateOnDay,
}: DesktopDayCellProps): React.JSX.Element {
  const summary = getDaySummary(daySchedules, totalActiveVehicles);
  const sortedSchedules = sortSchedulesByPriority(daySchedules);
  const singleRecord = selectedVehicleId ? (sortedSchedules[0] ?? null) : null;
  const usedCount = Math.max(0, totalActiveVehicles - summary.availableCount);
  const availabilityPct =
    totalActiveVehicles > 0
      ? Math.min(100, Math.round((summary.availableCount / totalActiveVehicles) * 100))
      : 0;

  const handleCellClick = (): void => {
    if (!selectedVehicleId) {
      onSelectDay(day.ymd);
      return;
    }
    if (singleRecord) onClickSchedule(singleRecord);
    else onClickCreateOnDay(day.ymd);
  };

  return (
    <div
      onClick={handleCellClick}
      className={cn(
        "group relative flex min-h-28 cursor-pointer flex-col justify-between p-2 transition-colors hover:bg-muted/40",
        !day.inCurrentMonth && "bg-muted/25 opacity-55",
        isSelected && "ring-2 ring-primary/40 ring-inset"
      )}
    >
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-1">
          <span
            className={cn(
              "inline-flex size-6 items-center justify-center rounded-full text-xs font-bold tabular-nums",
              day.isToday
                ? "bg-primary text-primary-foreground"
                : "text-foreground"
            )}
          >
            {day.dayNumber}
          </span>

          {!selectedVehicleId && totalActiveVehicles > 0 ? (
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                getAvailabilityPillClass(summary.isFullBooked, usedCount)
              )}
            >
              {summary.isFullBooked
                ? "Penuh"
                : `${summary.availableCount}/${totalActiveVehicles} siap`}
            </span>
          ) : null}

          {canEdit && !selectedVehicleId ? (
            <button
              type="button"
              aria-label={`Tambah jadwal ${day.ymd}`}
              onClick={(e) => {
                e.stopPropagation();
                onClickCreateOnDay(day.ymd);
              }}
              className="hidden size-5 items-center justify-center rounded bg-primary/10 text-primary group-hover:inline-flex hover:bg-primary hover:text-primary-foreground"
            >
              <Plus className="size-3" />
            </button>
          ) : null}
        </div>

        {!selectedVehicleId && totalActiveVehicles > 0 ? (
          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                getAvailabilityBarClass(summary.availableCount, totalActiveVehicles)
              )}
              style={{ width: `${availabilityPct}%` }}
            />
          </div>
        ) : null}
      </div>

      <DesktopDayCellBody
        selectedVehicleId={selectedVehicleId}
        sortedSchedules={sortedSchedules}
        onClickSchedule={onClickSchedule}
      />
    </div>
  );
}
