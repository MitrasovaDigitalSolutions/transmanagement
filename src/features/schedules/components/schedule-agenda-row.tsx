"use client";

import { Clock, MapPin, User } from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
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
  const customerName = item.bookingDetail?.customer_name;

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
          {item.vehicle?.name ?? `Armada #${item.vehicle_id}`}
          {customerName ? (
            <span className="ml-2 font-normal text-muted-foreground">
              — {customerName}
            </span>
          ) : null}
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
            <StatusChip status="warning" label="Driver belum dipilih" />
          ) : null}
        </div>
      </div>

      <StatusChip status={item.status} />
    </button>
  );
}
