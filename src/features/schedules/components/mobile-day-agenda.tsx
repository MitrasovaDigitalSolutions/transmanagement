"use client";

import { CalendarDays, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { DayAgendaActiveSection } from "@/features/schedules/components/day-agenda-active-section";
import { DayAgendaReadySection } from "@/features/schedules/components/day-agenda-ready-section";
import { MobileAgendaItem } from "@/features/schedules/components/mobile-agenda-item";
import {
  buildSortedDayDetailRows,
  type DayDetailRow,
} from "@/features/schedules/utils/schedule-sorting";
import { cn } from "@/lib/utils";
import type { Schedule, Vehicle } from "@/types/domain.types";
import { formatDateFullId } from "@/utils/date";

interface MobileDayAgendaProps {
  selectedDateYmd: string;
  vehicles: Vehicle[];
  daySchedules: Schedule[];
  canCreate: boolean;
  onSelectSchedule: (schedule: Schedule) => void;
  onCreateForVehicle: (vehicleId: number | null, ymd: string) => void;
}

type ChipFilter = "all" | "in_use" | "unavailable" | "ready";

function getFilteredRows(
  chip: ChipFilter,
  active: DayDetailRow[],
  ready: DayDetailRow[]
): DayDetailRow[] {
  if (chip === "in_use") {
    return active.filter((r) => r.status === "booked" || r.status === "in_use");
  }
  if (chip === "unavailable") {
    return active.filter(
      (r) => r.status === "maintenance" || r.status === "off"
    );
  }
  return chip === "ready" ? ready : [];
}

export function MobileDayAgenda({
  selectedDateYmd,
  vehicles,
  daySchedules,
  canCreate,
  onSelectSchedule,
  onCreateForVehicle,
}: MobileDayAgendaProps): React.JSX.Element {
  const [chip, setChip] = useState<ChipFilter>("all");

  const { active, ready, counts } = useMemo(
    () => buildSortedDayDetailRows(vehicles, daySchedules),
    [vehicles, daySchedules]
  );

  const chips: { key: ChipFilter; label: string }[] = [
    { key: "all", label: `Semua (${counts.all})` },
    { key: "in_use", label: `Terbooking (${counts.inUse})` },
    { key: "ready", label: `Siap (${counts.ready})` },
  ];

  const handleRowClick = (row: DayDetailRow): void => {
    if (row.schedule) onSelectSchedule(row.schedule);
    else onCreateForVehicle(row.vehicle.id, selectedDateYmd);
  };

  const singleRows = getFilteredRows(chip, active, ready);

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-foreground capitalize">
            {formatDateFullId(selectedDateYmd)}
          </h3>
          <p className="text-[11px] text-muted-foreground">
            {counts.inUse} terbooking · {counts.ready} tersedia
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            render={<Link href={`/schedules/daily?date=${selectedDateYmd}`} />}
            variant="outline"
            size="sm"
            className="h-8 gap-1 rounded-xl px-2.5 text-xs font-semibold"
          >
            <CalendarDays className="size-3.5" />
            <span>Harian</span>
          </Button>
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
      </div>

      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {chips.map((item) => (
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

      {chip === "all" ? (
        <div className="space-y-3">
          <DayAgendaActiveSection rows={active} onSelectRow={handleRowClick} />
          {ready.length > 0 ? (
            <DayAgendaReadySection
              rows={ready}
              selectedDateYmd={selectedDateYmd}
              canCreate={canCreate}
              onSelectSchedule={onSelectSchedule}
              onCreateForVehicle={onCreateForVehicle}
            />
          ) : null}
        </div>
      ) : null}

      {chip !== "all" && singleRows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-xs text-muted-foreground">
          Tidak ada unit pada kategori filter ini.
        </div>
      ) : null}

      {chip !== "all" && singleRows.length > 0 ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {singleRows.map((row) => (
            <MobileAgendaItem
              key={row.vehicle.id}
              vehicle={row.vehicle}
              schedule={row.schedule}
              status={row.status}
              availabilityAction={canCreate ? "add" : "view"}
              onClick={() => {
                handleRowClick(row);
              }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
