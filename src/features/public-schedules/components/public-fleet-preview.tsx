"use client";

import { Bus, CalendarRange, CalendarSearch, Check, Users } from "lucide-react";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";
import type { PublicVehicle } from "@/types/domain.types";
import { toStorageProxyUrl } from "@/utils/media";

interface PublicFleetPreviewProps {
  vehicles: PublicVehicle[];
  selectedVehicleId: string;
  onSelectVehicle: (vehicleId: number) => void;
  onInspectCalendar: (vehicleId: number) => void;
}

export function PublicFleetPreview({
  vehicles,
  selectedVehicleId,
  onSelectVehicle,
  onInspectCalendar,
}: PublicFleetPreviewProps): React.JSX.Element {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-2xl border border-dashed border-primary/35 bg-primary/5 p-3.5 text-xs text-foreground">
        <CalendarSearch className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="leading-relaxed">
          Pilih <strong>Tanggal Mulai</strong> &{" "}
          <strong>Tanggal Selesai</strong> di atas, lalu ketuk{" "}
          <strong>Cek Ketersediaan</strong> untuk melihat unit yang masih tersedia
        </p>
      </div>

      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-extrabold tracking-wide text-foreground uppercase">
          Daftar Armada Kami
        </h2>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-foreground tabular-nums">
          {vehicles.length} unit
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {vehicles.map((vehicle) => {
          const thumb = toStorageProxyUrl(vehicle.thumbnail_url);
          const isPicked = selectedVehicleId === String(vehicle.id);
          return (
            <article
              key={vehicle.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs"
            >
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
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-semibold text-primary">
                      {vehicle.vehicle_type.name}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-bold text-foreground tabular-nums">
                      <Users className="size-3 text-primary" />
                      {vehicle.seat_capacity} kursi
                    </span>
                  </div>
                  <h3 className="truncate text-sm font-extrabold text-foreground">
                    {vehicle.name}
                  </h3>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {vehicle.year ? `Tahun ${vehicle.year} · ` : ""}
                    <span className="font-semibold text-foreground/85">
                      {vehicle.code}
                    </span>{" "}
                    (<span className="font-mono">{vehicle.plate_number}</span>)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-2.5">
                <Button
                  type="button"
                  variant={isPicked ? "default" : "outline"}
                  size="sm"
                  onClick={() => { onSelectVehicle(vehicle.id); }}
                  className="h-9 gap-1 rounded-xl text-xs font-semibold"
                >
                  {isPicked ? <Check className="size-3.5" /> : null}
                  <span>{isPicked ? "Dipilih" : "Pilih Unit"}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => { onInspectCalendar(vehicle.id); }}
                  className="h-9 gap-1 rounded-xl text-xs font-semibold"
                >
                  <CalendarRange className="size-3.5" />
                  <span>Kalender</span>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
