"use client";

import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { MobileAgendaItem } from "@/features/schedules/components/mobile-agenda-item";
import { cn } from "@/lib/utils";
import type { Schedule, ScheduleStatus, Vehicle } from "@/types/domain.types";
import { formatDateFullId } from "@/utils/date";

interface MobileDayAgendaProps {
  selectedDateYmd: string;
  vehicles: Vehicle[];
  daySchedules: Schedule[];
  canCreate: boolean;
  onSelectSchedule: (schedule: Schedule) => void;
  onCreateForVehicle: (vehicleId: number | null, ymd: string) => void;
}

type ChipFilter = "all" | "in_use" | "ready" | "unavailable";

const CHIPS: { key: ChipFilter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "in_use", label: "Dibooking" },
  { key: "ready", label: "Tersedia (Siap)" },
  { key: "unavailable", label: "Bengkel / Libur" },
];

export function MobileDayAgenda({
  selectedDateYmd,
  vehicles,
  daySchedules,
  canCreate,
  onSelectSchedule,
  onCreateForVehicle,
}: MobileDayAgendaProps): React.JSX.Element {
  const [chip, setChip] = useState<ChipFilter>("all");

  const rows = useMemo(() => {
    const scheduleByVehicle = new Map<number, Schedule>();
    for (const item of daySchedules) {
      scheduleByVehicle.set(item.vehicle_id, item);
    }

    return vehicles
      .map((vehicle) => {
        const schedule = scheduleByVehicle.get(vehicle.id) ?? null;
        const status: ScheduleStatus = schedule?.status ?? "ready";
        return { vehicle, schedule, status };
      })
      .filter((row) => {
        if (chip === "in_use") return row.status === "in_use";
        if (chip === "ready") return row.status === "ready";
        if (chip === "unavailable") {
          return row.status === "maintenance" || row.status === "off";
        }
        return true;
      });
  }, [vehicles, daySchedules, chip]);

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-foreground capitalize">
            {formatDateFullId(selectedDateYmd)}
          </h3>
          <p className="text-[11px] text-muted-foreground">
            {daySchedules.length} jadwal tercatat · {vehicles.length} unit total
          </p>
        </div>
        {canCreate ? (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onCreateForVehicle(null, selectedDateYmd);
            }}
            className="h-8 gap-1 rounded-xl px-3 text-xs font-semibold"
          >
            <Plus className="size-3.5" />
            <span>Tambah</span>
          </Button>
        ) : null}
      </div>

      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {CHIPS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setChip(item.key);
            }}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
              chip === item.key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-xs text-muted-foreground">
          Tidak ada unit pada kategori filter ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {rows.map(({ vehicle, schedule, status }) => (
            <MobileAgendaItem
              key={vehicle.id}
              vehicle={vehicle}
              schedule={schedule}
              status={status}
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
      )}
    </div>
  );
}
