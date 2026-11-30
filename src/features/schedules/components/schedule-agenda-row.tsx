"use client";

import { AlertTriangle, Clock, MapPin, User } from "lucide-react";
import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
import { isMissingDriverAlert } from "@/features/schedules/utils/schedule-sorting";
import { cn } from "@/lib/utils";
import type { Schedule } from "@/types/domain.types";
import { toTime } from "@/utils/date";

interface ScheduleAgendaRowProps {
  item: Schedule;
  onClick: (schedule: Schedule) => void;
}

export function ScheduleAgendaRow({
  item,
  onClick,
}: ScheduleAgendaRowProps): React.JSX.Element {
  const meta = SCHEDULE_STATUS_META[item.status];
  const timeStr = toTime(item.departure_time);
  const missingDriver = isMissingDriverAlert(item.status, item);

  return (
    <button
      type="button"
      onClick={() => {
        onClick(item);
      }}
      className={cn(
        "flex w-full flex-col justify-between gap-2 border-b border-border/70 p-3.5 text-left transition-colors last:border-b-0 hover:bg-muted/40 sm:flex-row sm:items-center",
        meta.cardAccentClass
      )}
    >
      <div className="min-w-0 space-y-1">
        <p className="truncate text-xs font-bold text-foreground">
          {item.vehicle?.code ?? `#${item.vehicle_id}`} ·{" "}
          {item.vehicle?.name ?? "Unit"}
          <span className="ml-2 font-mono text-[11px] font-normal text-muted-foreground">
            {item.vehicle?.plate_number}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          {timeStr ? (
            <span className="inline-flex items-center gap-1 font-mono font-semibold text-foreground">
              <Clock className="size-3 text-primary" />
              {timeStr} WIB
            </span>
          ) : null}
          {item.destination ? (
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <MapPin className="size-3 text-primary" />
              {item.destination}
            </span>
          ) : null}
          {item.driver ? (
            <span className="inline-flex items-center gap-1">
              <User className="size-3" />
              {item.driver.name}
            </span>
          ) : null}
          {missingDriver ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="size-3" />
              Belum ada driver
            </span>
          ) : null}
        </div>
      </div>

      <ScheduleStatusBadge status={item.status} />
    </button>
  );
}
