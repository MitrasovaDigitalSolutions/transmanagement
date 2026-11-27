"use client";

import { Bus, Clock, MapPin, User, Users } from "lucide-react";
import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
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
  const { vehicle, schedule, status, is_recorded: isRecorded } = item;
  const meta = SCHEDULE_STATUS_META[status];
  const thumb = toStorageProxyUrl(vehicle.thumbnail_url);
  const timeStr = toTime(schedule?.departure_time);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full flex-col gap-3 rounded-2xl border border-border bg-card p-3.5 text-left shadow-2xs transition-colors hover:border-primary/40 active:bg-muted/50",
        meta.cardAccentClass
      )}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-3">
          {thumb ? (
            <SmartImage
              src={thumb}
              alt={vehicle.name}
              width={48}
              height={48}
              className="size-12 shrink-0 rounded-xl border border-border object-cover"
            />
          ) : (
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground">
              <Bus className="size-5" />
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold text-foreground">
                {vehicle.code}
              </span>
              <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
                {vehicle.plate_number}
              </span>
            </div>
            <p className="truncate text-xs font-medium text-foreground/90">
              {vehicle.name}
            </p>
            {vehicle.vehicle_type ? (
              <Badge variant="outline" className="mt-1 text-[10px]">
                {vehicle.vehicle_type.name}
              </Badge>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <ScheduleStatusBadge status={status} />
          {!isRecorded ? (
            <span className="text-[10px] text-muted-foreground">
              Belum dicatat
            </span>
          ) : null}
        </div>
      </div>

      {schedule ? (
        <div className="space-y-1.5 rounded-xl bg-muted/40 p-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {timeStr ? (
              <span className="inline-flex items-center gap-1.5 font-mono font-bold text-foreground">
                <Clock className="size-3.5 text-primary" />
                {timeStr}
              </span>
            ) : null}
            {schedule.destination ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <MapPin className="size-3.5 text-primary" />
                {schedule.destination}
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            {schedule.driver ? (
              <span className="inline-flex items-center gap-1">
                <User className="size-3" />
                Driver: <strong className="text-foreground">{schedule.driver.name}</strong>
              </span>
            ) : null}
            {schedule.kondektur ? (
              <span className="inline-flex items-center gap-1">
                <Users className="size-3" />
                Kondektur: <strong className="text-foreground">{schedule.kondektur.name}</strong>
              </span>
            ) : null}
          </div>
          {schedule.notes ? (
            <p className="text-[11px] text-muted-foreground">{schedule.notes}</p>
          ) : null}
        </div>
      ) : null}
    </button>
  );
}
