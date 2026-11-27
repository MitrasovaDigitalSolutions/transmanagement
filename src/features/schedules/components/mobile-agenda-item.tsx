"use client";

import { Clock, MapPin, User } from "lucide-react";
import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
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

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full flex-col gap-1.5 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-primary/40 active:bg-muted/50",
        meta.cardAccentClass
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-xs font-extrabold text-foreground">
            {vehicle.code} · {vehicle.name}
          </span>
          <span className="ml-2 font-mono text-[10px] text-muted-foreground">
            {vehicle.plate_number}
          </span>
        </div>
        <ScheduleStatusBadge status={status} />
      </div>

      {schedule ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          {timeText ? (
            <span className="inline-flex items-center gap-1 font-mono font-semibold text-foreground">
              <Clock className="size-3 text-primary" />
              {timeText}
            </span>
          ) : null}
          {schedule.destination ? (
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <MapPin className="size-3 text-primary" />
              {schedule.destination}
            </span>
          ) : null}
          {schedule.driver ? (
            <span className="inline-flex items-center gap-1">
              <User className="size-3" />
              {schedule.driver.name}
            </span>
          ) : null}
        </div>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          Siap dioperasikan (belum dicatat)
        </p>
      )}
    </button>
  );
}
