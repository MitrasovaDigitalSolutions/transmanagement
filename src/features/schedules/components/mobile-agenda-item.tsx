"use client";

import { AlertTriangle, Clock, MapPin, User } from "lucide-react";
import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
import { isMissingDriverAlert } from "@/features/schedules/utils/schedule-sorting";
import { cn } from "@/lib/utils";
import type { Schedule, ScheduleStatus, Vehicle } from "@/types/domain.types";
import { toTime } from "@/utils/date";

interface MobileAgendaItemProps {
  vehicle: Vehicle;
  schedule: Schedule | null;
  status: ScheduleStatus;
  onClick: () => void;
}

export function MobileAgendaItem({
  vehicle,
  schedule,
  status,
  onClick,
}: MobileAgendaItemProps): React.JSX.Element {
  const meta = SCHEDULE_STATUS_META[status];
  const timeText = toTime(schedule?.departure_time);
  const missingDriver = isMissingDriverAlert(status, schedule);

  if (status === "ready") {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex w-full items-center justify-between gap-2.5 rounded-xl border border-border bg-card p-2.5 text-left transition-colors hover:border-primary/40 active:bg-muted/50",
          meta.cardAccentClass
        )}
      >
        <div className="min-w-0">
          <p className="truncate text-xs font-extrabold text-foreground">
            {vehicle.code} · {vehicle.name}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            <span className="font-mono">{vehicle.plate_number}</span> ·{" "}
            {vehicle.seat_capacity} kursi
            {schedule?.driver ? ` · Standby: ${schedule.driver.name}` : ""}
          </p>
        </div>
        <ScheduleStatusBadge status="ready" className="shrink-0" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full flex-col gap-1.5 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-primary/40 active:bg-muted/50",
        meta.cardAccentClass
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-extrabold text-foreground">
            {vehicle.code} · {vehicle.name}
          </p>
          <p className="text-[10px] text-muted-foreground">
            <span className="font-mono">{vehicle.plate_number}</span> ·{" "}
            {vehicle.seat_capacity} kursi
          </p>
        </div>
        <ScheduleStatusBadge status={status} className="shrink-0" />
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        {timeText ? (
          <span className="inline-flex items-center gap-1 font-mono font-semibold text-foreground">
            <Clock className="size-3 text-primary" />
            {timeText} WIB
          </span>
        ) : null}
        {schedule?.destination ? (
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <MapPin className="size-3 text-primary" />
            {schedule.destination}
          </span>
        ) : null}
        {schedule?.driver ? (
          <span className="inline-flex items-center gap-1">
            <User className="size-3" />
            {schedule.driver.name}
          </span>
        ) : null}
        {missingDriver ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
            <AlertTriangle className="size-3" />
            Belum ada driver
          </span>
        ) : null}
      </div>
    </button>
  );
}
