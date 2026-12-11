"use client";

import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
import { SmartImage } from "@/components/shared/smart-image";
import { cn } from "@/lib/utils";
import type { Schedule } from "@/types/domain.types";
import { toTime } from "@/utils/date";
import { toStorageProxyUrl } from "@/utils/media";

interface DesktopDayCellBodyProps {
  selectedVehicleId: number | null;
  sortedSchedules: Schedule[];
  onClickSchedule: (schedule: Schedule) => void;
}

export function DesktopDayCellBody({
  selectedVehicleId,
  sortedSchedules,
  onClickSchedule,
}: DesktopDayCellBodyProps): React.JSX.Element {
  const singleRecord = selectedVehicleId ? (sortedSchedules[0] ?? null) : null;

  if (selectedVehicleId && singleRecord) {
    const singleCellClass =
      singleRecord.status === "booked" || singleRecord.status === "in_use"
        ? "border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-200"
        : SCHEDULE_STATUS_META[singleRecord.status].cellClass;
    return (
      <div
        className={cn(
          "mt-1.5 flex-1 rounded-xl border p-2 text-[11px]",
          singleCellClass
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
    );
  }

  if (selectedVehicleId) {
    return (
      <div className="mt-1.5 flex flex-1 flex-col justify-center rounded-xl border border-dashed border-emerald-500/35 bg-emerald-50/40 p-2 text-center text-[11px] text-emerald-700 dark:bg-emerald-950/25 dark:text-emerald-300">
        <span className="font-semibold">Siap</span>
        <span className="text-[10px] opacity-75">belum dicatat</span>
      </div>
    );
  }

  return (
    <div className="mt-1.5 flex-1 space-y-1">
      {sortedSchedules.slice(0, 2).map((item) => {
        const meta = SCHEDULE_STATUS_META[item.status];
        const timeStr = toTime(item.departure_time);
        const thumbnail = toStorageProxyUrl(item.vehicle?.thumbnail_url);
        return (
          <button
            key={item.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClickSchedule(item);
            }}
            title={`${item.vehicle?.name ?? ""} · ${meta.label}${item.destination ? ` → ${item.destination}` : ""}`}
            className={cn(
              "flex w-full items-center gap-1 truncate rounded-md border px-1 py-0.5 text-left text-[10px] font-semibold transition-opacity hover:opacity-85",
              meta.pillClass
            )}
          >
            {thumbnail ? (
              <SmartImage
                src={thumbnail}
                alt=""
                width={16}
                height={16}
                className="size-4 shrink-0 rounded object-cover"
              />
            ) : null}
            <span className={cn("size-1.5 shrink-0 rounded-full", meta.dotClass)} />
            <span className="truncate">
              {timeStr ? `${timeStr} ` : ""}
              {item.vehicle?.name ?? `#${item.vehicle_id}`}
              {item.destination ? ` · ${item.destination}` : ""}
            </span>
          </button>
        );
      })}
      {sortedSchedules.length > 2 ? (
        <span className="block px-1 text-[10px] font-bold text-primary">
          +{sortedSchedules.length - 2} lagi
        </span>
      ) : null}
    </div>
  );
}
