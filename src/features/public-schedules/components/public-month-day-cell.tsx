"use client";

import { cn } from "@/lib/utils";
import type { PublicScheduleItem } from "@/types/domain.types";
import type { CalendarGridDay } from "@/utils/date";

interface PublicMonthDayCellProps {
  day: CalendarGridDay;
  dayBusySchedules: PublicScheduleItem[];
  totalVehicles: number;
  selectedVehicleId: number | null;
  isSelected: boolean;
  isPast: boolean;
  onSelectDay: (ymd: string) => void;
}

function getMobileTintClass(
  selectedVehicleId: number | null,
  availableCount: number,
  totalVehicles: number,
  singleBusy: PublicScheduleItem | null
): string {
  if (selectedVehicleId) {
    return singleBusy
      ? "bg-rose-500/15 md:bg-transparent"
      : "bg-emerald-500/10 md:bg-transparent";
  }
  if (totalVehicles > 0 && availableCount === 0) {
    return "bg-rose-500/12 md:bg-transparent";
  }
  if (totalVehicles > 0 && availableCount < totalVehicles) {
    return "bg-amber-500/12 md:bg-transparent";
  }
  return "";
}

function getAvailabilityBarClass(availableCount: number, totalVehicles: number): string {
  if (totalVehicles === 0) return "bg-muted";
  const availablePct = (availableCount / totalVehicles) * 100;
  if (availablePct <= 25) return "bg-rose-500";
  if (availablePct < 70) return "bg-amber-500";
  return "bg-emerald-500";
}

function getSingleDayMarkerClass(
  singleBusy: PublicScheduleItem | null
): string {
  if (!singleBusy) return "bg-emerald-500";
  if (singleBusy.status === "booked" || singleBusy.status === "in_use") {
    return "bg-rose-500";
  }
  return "bg-amber-500";
}

export function PublicMonthDayCell({
  day,
  dayBusySchedules,
  totalVehicles,
  selectedVehicleId,
  isSelected,
  isPast,
  onSelectDay,
}: PublicMonthDayCellProps): React.JSX.Element {
  const busyVehicleIds = new Set(dayBusySchedules.map((s) => s.vehicle.id));
  const busyCount = busyVehicleIds.size;
  const availableCount = Math.max(0, totalVehicles - busyCount);
  const singleBusy = selectedVehicleId ? (dayBusySchedules[0] ?? null) : null;
  const availablePct =
    totalVehicles > 0
      ? Math.min(100, Math.round((availableCount / totalVehicles) * 100))
      : 0;

  let singleBadgeLabel = "Tersedia";
  let singleBadgeClass =
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
  if (singleBusy) {
    singleBadgeLabel =
      singleBusy.status === "booked" || singleBusy.status === "in_use"
        ? "Terbooking"
        : "Tidak Tersedia";
    singleBadgeClass =
      singleBusy.status === "booked" || singleBusy.status === "in_use"
        ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
        : "bg-amber-500/15 text-amber-700 dark:text-amber-300";
  }

  let mobileCountClass = "text-emerald-700 dark:text-emerald-300";
  if (availableCount === 0) mobileCountClass = "text-rose-600 dark:text-rose-300";
  else if (availableCount < totalVehicles) {
    mobileCountClass = "text-amber-700 dark:text-amber-300";
  }

  return (
    <button
      type="button"
      onClick={() => { onSelectDay(day.ymd); }}
      className={cn(
        "flex min-h-14 flex-col items-center justify-between p-1.5 text-left transition-colors hover:bg-muted/40 md:min-h-24 md:items-stretch md:p-2",
        getMobileTintClass(selectedVehicleId, availableCount, totalVehicles, singleBusy),
        !day.inCurrentMonth && "bg-muted/20 opacity-40",
        day.inCurrentMonth && isPast && "opacity-60",
        isSelected && "bg-primary/8 ring-2 ring-primary ring-inset"
      )}
    >
      <div className="flex w-full items-center justify-center md:justify-between">
        <span
          className={cn(
            "inline-flex size-6 items-center justify-center rounded-full text-xs font-bold tabular-nums",
            day.isToday ? "bg-primary text-primary-foreground" : "text-foreground"
          )}
        >
          {day.dayNumber}
        </span>
      </div>

      {selectedVehicleId ? (
        <span
          className={cn(
            "size-2 rounded-full md:hidden",
            getSingleDayMarkerClass(singleBusy)
          )}
        />
      ) : null}

      {!selectedVehicleId && totalVehicles > 0 ? (
        <span className={cn("text-[9px] leading-none font-extrabold tabular-nums md:hidden", mobileCountClass)}>
          {availableCount === 0 ? "Penuh" : `${availableCount}/${totalVehicles}`}
        </span>
      ) : null}

      {selectedVehicleId ? (
        <div className="hidden space-y-1 md:block">
          <span
            className={cn(
              "inline-flex w-full items-center justify-center rounded-lg px-1.5 py-1 text-[10px] font-bold",
              singleBadgeClass
            )}
          >
            {singleBadgeLabel}
          </span>
          {singleBusy?.destination ? (
            <p className="truncate px-0.5 text-[10px] font-medium text-muted-foreground">
              {singleBusy.destination}
            </p>
          ) : null}
        </div>
      ) : null}

      {!selectedVehicleId && totalVehicles > 0 ? (
        <div className="hidden space-y-1 md:block">
          <p
            className={cn(
              "text-[10px] font-bold tabular-nums",
              availableCount === 0
                ? "text-rose-600 dark:text-rose-300"
                : "text-foreground/85"
            )}
          >
            {availableCount === 0
              ? "Penuh"
              : `${availableCount}/${totalVehicles} tersedia`}
          </p>
          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full transition-all", getAvailabilityBarClass(availableCount, totalVehicles))}
              style={{ width: `${availablePct}%` }}
            />
          </div>
        </div>
      ) : null}
    </button>
  );
}
