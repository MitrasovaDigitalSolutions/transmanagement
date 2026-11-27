"use client";

import { Plus } from "lucide-react";
import {
  getDaySummary,
  SCHEDULE_STATUS_META,
} from "@/features/schedules/utils/schedule-helpers";
import { cn } from "@/lib/utils";
import type { Schedule } from "@/types/domain.types";
import type { CalendarGridDay } from "@/utils/date";
import { toTime } from "@/utils/date";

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
  const singleRecord = selectedVehicleId ? (daySchedules[0] ?? null) : null;

  const handleCellClick = (): void => {
    if (!selectedVehicleId) {
      onSelectDay(day.ymd);
      return;
    }
    if (singleRecord) {
      onClickSchedule(singleRecord);
    } else {
      onClickCreateOnDay(day.ymd);
    }
  };

  return (
    <div
      onClick={handleCellClick}
      className={cn(
        "group relative flex min-h-30 cursor-pointer flex-col justify-between p-2 transition-colors hover:bg-muted/40",
        !day.inCurrentMonth && "bg-muted/25 opacity-55",
        isSelected && "ring-2 ring-primary/40 ring-inset"
      )}
    >
      <div className="flex items-center justify-between gap-1">
        <span
          className={cn(
            "inline-flex size-6 items-center justify-center rounded-full text-xs font-bold tabular-nums",
            day.isToday ? "bg-primary text-primary-foreground" : "text-foreground"
          )}
        >
          {day.dayNumber}
        </span>

        {!selectedVehicleId && totalActiveVehicles > 0 ? (
          <span
            className={cn(
              "rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
              summary.isFullBooked
                ? "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                : "bg-muted text-muted-foreground"
            )}
          >
            {summary.availableCount}/{totalActiveVehicles} siap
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

      {selectedVehicleId && singleRecord ? (
        <div
          className={cn(
            "mt-1.5 flex-1 rounded-xl border p-2 text-[11px]",
            SCHEDULE_STATUS_META[singleRecord.status].cellClass
          )}
        >
          <p className="font-bold">
            {SCHEDULE_STATUS_META[singleRecord.status].label}
          </p>
          {singleRecord.departure_time ? (
            <p className="font-mono text-[10px]">
              {toTime(singleRecord.departure_time)}
            </p>
          ) : null}
          {singleRecord.destination ? (
            <p className="truncate font-medium">{singleRecord.destination}</p>
          ) : null}
          {singleRecord.driver ? (
            <p className="truncate text-[10px] opacity-80">
              {singleRecord.driver.name}
            </p>
          ) : null}
        </div>
      ) : null}

      {selectedVehicleId && !singleRecord ? (
        <div className="mt-1.5 flex flex-1 flex-col justify-center rounded-xl border border-dashed border-emerald-500/35 bg-emerald-50/40 p-2 text-center text-[11px] text-emerald-700 dark:bg-emerald-950/25 dark:text-emerald-300">
          <span className="font-semibold">Siap</span>
          <span className="text-[10px] opacity-75">belum dicatat</span>
        </div>
      ) : null}

      {!selectedVehicleId ? (
        <div className="mt-1.5 flex-1 space-y-1">
          {daySchedules.slice(0, 3).map((item) => {
            const meta = SCHEDULE_STATUS_META[item.status];
            const timeStr = toTime(item.departure_time);
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClickSchedule(item);
                }}
                title={`${item.vehicle?.code ?? ""} · ${meta.label}${item.destination ? ` → ${item.destination}` : ""}`}
                className={cn(
                  "flex w-full items-center gap-1 truncate rounded-md border px-1.5 py-0.5 text-left text-[10px] font-semibold transition-opacity hover:opacity-85",
                  meta.pillClass
                )}
              >
                <span
                  className={cn("size-1.5 shrink-0 rounded-full", meta.dotClass)}
                />
                <span className="truncate">
                  {timeStr ? `${timeStr} ` : ""}
                  {item.vehicle?.code ?? `#${item.vehicle_id}`}
                  {item.destination ? ` → ${item.destination}` : ""}
                </span>
              </button>
            );
          })}
          {daySchedules.length > 3 ? (
            <span className="block px-1 text-[10px] font-bold text-primary">
              +{daySchedules.length - 3} unit lainnya
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
