"use client";

import { AlertTriangle, Bus, Clock, MapPin, User, Users } from "lucide-react";
import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { SmartImage } from "@/components/shared/smart-image";
import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
import { isMissingDriverAlert } from "@/features/schedules/utils/schedule-sorting";
import { cn } from "@/lib/utils";
import type { DailyScheduleItem } from "@/types/domain.types";
import { toTime } from "@/utils/date";
import { toStorageProxyUrl } from "@/utils/media";

interface DailyVehicleCardProps {
  item: DailyScheduleItem;
  onClick: () => void;
}

export function DailyVehicleCard({
  item,
  onClick,
}: DailyVehicleCardProps): React.JSX.Element {
  const { vehicle, schedule, status } = item;
  const meta = SCHEDULE_STATUS_META[status];
  const thumb = toStorageProxyUrl(vehicle.thumbnail_url);
  const timeStr = toTime(schedule?.departure_time);
  const missingDriver = isMissingDriverAlert(status, schedule);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full flex-col gap-2.5 rounded-2xl border border-border bg-card p-3 text-left shadow-2xs transition-colors hover:border-primary/40 active:bg-muted/50",
        meta.cardAccentClass
      )}
    >
      <div className="flex items-start justify-between gap-2">
        {status === "booked" || status === "in_use" ? (
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            {timeStr ? (
              <span className="inline-flex items-center gap-1 font-mono text-sm font-extrabold text-foreground tabular-nums">
                <Clock className="size-3.5 text-primary" />
                {timeStr} WIB
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                <Clock className="size-3" />
                Jam belum diisi
              </span>
            )}
            {schedule?.destination ? (
              <span className="inline-flex min-w-0 items-center gap-1 truncate text-xs font-bold text-foreground">
                <MapPin className="size-3.5 shrink-0 text-primary" />
                {schedule.destination}
              </span>
            ) : null}
          </div>
        ) : (
          <p className="text-xs font-bold text-foreground">{meta.label}</p>
        )}
        <ScheduleStatusBadge status={status} className="shrink-0" />
      </div>

      <div className="flex items-center gap-2.5">
        {thumb ? (
          <SmartImage
            src={thumb}
            alt={vehicle.name}
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-xl border border-border object-cover"
          />
        ) : (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground">
            <Bus className="size-4" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold text-foreground">
              {vehicle.code}
            </span>
            <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
              {vehicle.plate_number}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {vehicle.name}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            {vehicle.vehicle_type?.name ?? "Unit"} · {vehicle.seat_capacity}{" "}
            kursi
          </p>
        </div>
      </div>

      {schedule?.driver || schedule?.kondektur || missingDriver || schedule?.notes ? (
        <div className="space-y-1 rounded-xl bg-muted/40 px-2.5 py-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
            {missingDriver ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="size-3" />
                Belum ada driver
              </span>
            ) : null}
            {schedule?.driver ? (
              <span className="inline-flex items-center gap-1">
                <User className="size-3 text-blue-500" />
                <strong className="text-foreground">
                  {schedule.driver.name}
                </strong>
              </span>
            ) : null}
            {schedule?.kondektur ? (
              <span className="inline-flex items-center gap-1">
                <Users className="size-3 text-indigo-500" />
                <strong className="text-foreground">
                  {schedule.kondektur.name}
                </strong>
              </span>
            ) : null}
          </div>
          {schedule?.notes ? (
            <p className="truncate text-[11px] text-muted-foreground">
              {schedule.notes}
            </p>
          ) : null}
        </div>
      ) : null}
    </button>
  );
}
