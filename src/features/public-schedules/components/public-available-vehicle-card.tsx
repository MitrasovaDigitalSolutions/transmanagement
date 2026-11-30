"use client";

import { Bus, CalendarRange, Users } from "lucide-react";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PublicVehicle } from "@/types/domain.types";
import { toStorageProxyUrl } from "@/utils/media";

interface PublicAvailableVehicleCardProps {
  vehicle: PublicVehicle;
  totalDays: number;
  onInspectCalendar: (vehicleId: number) => void;
}

export function PublicAvailableVehicleCard({
  vehicle,
  totalDays,
  onInspectCalendar,
}: PublicAvailableVehicleCardProps): React.JSX.Element {
  const thumb = toStorageProxyUrl(vehicle.thumbnail_url);

  return (
    <article className="flex flex-col justify-between gap-3 rounded-2xl border border-border border-l-4 border-l-emerald-500 bg-card p-3.5 shadow-2xs transition-colors hover:border-primary/40">
      <div className="flex items-start gap-3">
        {thumb ? (
          <SmartImage
            src={thumb}
            alt={vehicle.name}
            width={56}
            height={56}
            className="size-14 shrink-0 rounded-xl border border-border object-cover"
          />
        ) : (
          <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground">
            <Bus className="size-6" />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <Badge variant="success" className="text-[10px]">
              Tersedia{totalDays > 1 ? ` · ${totalDays} hari` : ""}
            </Badge>
            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-bold text-foreground tabular-nums">
              <Users className="size-3 text-primary" />
              {vehicle.seat_capacity} kursi
            </span>
          </div>

          <h3 className="truncate text-sm font-extrabold text-foreground">
            {vehicle.name}
          </h3>

          <p className="truncate text-[11px] text-muted-foreground">
            {vehicle.vehicle_type.name}
            {vehicle.year ? ` · Tahun ${vehicle.year}` : ""} ·{" "}
            <span className="font-semibold text-foreground/85">
              {vehicle.code}
            </span>{" "}
            (<span className="font-mono">{vehicle.plate_number}</span>)
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-border/60 pt-2.5 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
          Bebas jadwal pada rentang tanggal dipilih
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => { onInspectCalendar(vehicle.id); }}
          className="h-9 w-full gap-1.5 rounded-xl px-3 text-xs font-semibold sm:h-8 sm:w-auto sm:rounded-lg sm:text-[11px]"
        >
          <CalendarRange className="size-3.5" />
          <span>Lihat Kalender</span>
        </Button>
      </div>
    </article>
  );
}
