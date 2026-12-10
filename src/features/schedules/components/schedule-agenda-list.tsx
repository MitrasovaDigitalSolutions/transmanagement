"use client";

import { CalendarRange } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ScheduleAgendaRow } from "@/features/schedules/components/schedule-agenda-row";
import { sortSchedulesByPriority } from "@/features/schedules/utils/schedule-sorting";
import type { Schedule } from "@/types/domain.types";
import { formatDateFullId, toDateOnly } from "@/utils/date";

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
        const items = sortSchedulesByPriority(grouped.get(dateKey) ?? []);
        return (
          <div
            key={dateKey}
            className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
          >
            <div className="sticky top-0 z-10 border-b border-border bg-muted/85 px-4 py-2.5 backdrop-blur-xs">
              <h3 className="text-xs font-extrabold text-foreground capitalize">
                {formatDateFullId(dateKey)}
              </h3>
            </div>
            {items.map((item) => (
              <ScheduleAgendaRow
                key={item.id}
                item={item}
                onClick={onClickSchedule}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
