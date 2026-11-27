"use client";

import { CalendarRange, Clock, MapPin, User } from "lucide-react";
import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
import { cn } from "@/lib/utils";
import type { Schedule } from "@/types/domain.types";
import { formatDateFullId, toDateOnly, toTime } from "@/utils/date";

interface ScheduleAgendaListProps {
  schedules: Schedule[];
  onClickSchedule: (schedule: Schedule) => void;
}

export function ScheduleAgendaList({
  schedules,
  onClickSchedule,
}: ScheduleAgendaListProps): React.JSX.Element {
  if (schedules.length === 0) {
    return (
      <EmptyState
        icon={<CalendarRange className="size-6" />}
        title="Belum ada jadwal tercatat di bulan ini"
        description="Semua armada berstatus siap beroperasi atau belum ada perjalanan tercatat."
      />
    );
  }

  const grouped = new Map<string, Schedule[]>();
  for (const item of schedules) {
    const key = toDateOnly(item.schedule_date);
    if (!key) {
      continue;
    }
    const list = grouped.get(key) ?? [];
    list.push(item);
    grouped.set(key, list);
  }

  const sortedDates = Array.from(grouped.keys()).sort();

  return (
    <div className="space-y-4">
      {sortedDates.map((dateKey) => {
        const items = grouped.get(dateKey) ?? [];
        return (
          <div
            key={dateKey}
            className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
          >
            <div className="border-b border-border bg-muted/50 px-4 py-2.5">
              <h3 className="text-xs font-extrabold text-foreground capitalize">
                {formatDateFullId(dateKey)}
              </h3>
            </div>
            <div className="divide-y divide-border/70">
              {items.map((item) => {
                const meta = SCHEDULE_STATUS_META[item.status];
                const timeStr = toTime(item.departure_time);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onClickSchedule(item);
                    }}
                    className={cn(
                      "flex w-full flex-col justify-between gap-2 p-3.5 text-left transition-colors hover:bg-muted/40 sm:flex-row sm:items-center",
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
                            {timeStr}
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
                      </div>
                    </div>

                    <ScheduleStatusBadge status={item.status} />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
