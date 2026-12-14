"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { MobileAgendaItem } from "@/features/schedules/components/mobile-agenda-item";
import type { DayDetailRow } from "@/features/schedules/utils/schedule-sorting";
import type { Schedule } from "@/types/domain.types";

interface DayAgendaReadySectionProps {
  rows: DayDetailRow[];
  selectedDateYmd: string;
  canCreate: boolean;
  onSelectSchedule: (schedule: Schedule) => void;
  onCreateForVehicle: (vehicleId: number | null, ymd: string) => void;
}

export function DayAgendaReadySection({
  rows,
  selectedDateYmd,
  canCreate,
  onSelectSchedule,
  onCreateForVehicle,
}: DayAgendaReadySectionProps): React.JSX.Element {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-emerald-500" />
          <span className="text-[11px] font-extrabold tracking-wide text-foreground uppercase">
            Armada Siap Digunakan
          </span>
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
            {rows.length} unit
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setCollapsed((prev) => !prev);
          }}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <span>{collapsed ? "Tampilkan" : "Sembunyikan"}</span>
          {collapsed ? (
            <ChevronDown className="size-3.5" />
          ) : (
            <ChevronUp className="size-3.5" />
          )}
        </button>
      </div>

      {!collapsed ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {rows.map(({ vehicle, schedule, status }) => (
            <MobileAgendaItem
              key={vehicle.id}
              vehicle={vehicle}
              schedule={schedule}
              status={status}
              availabilityAction={canCreate ? "add" : "view"}
              onClick={() => {
                if (schedule) {
                  onSelectSchedule(schedule);
                } else {
                  onCreateForVehicle(vehicle.id, selectedDateYmd);
                }
              }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
