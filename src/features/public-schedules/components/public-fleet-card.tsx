"use client";

import { Bus, Images, Users } from "lucide-react";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";
import type { PublicVehicle } from "@/types/domain.types";
import { toStorageProxyUrl } from "@/utils/media";

interface PublicFleetCardProps {
  vehicle: PublicVehicle;
  onOpenGallery: (vehicle: PublicVehicle) => void;
}

export function PublicFleetCard({
  vehicle,
  onOpenGallery,
}: PublicFleetCardProps): React.JSX.Element {
  const thumb = toStorageProxyUrl(vehicle.thumbnail_url);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xs transition-colors hover:border-primary/40">
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border/70 bg-muted">
        {thumb ? (
          <SmartImage
            src={thumb}
            alt={vehicle.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            fallback={<Bus className="size-10 text-muted-foreground/50" />}
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground/50">
            <Bus className="size-10" />
          </div>
        )}

        <span className="absolute top-2.5 left-2.5 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
          {vehicle.code}
        </span>

        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-card/90 px-2 py-1 text-[11px] font-bold text-foreground shadow-2xs backdrop-blur-xs tabular-nums">
          <Users className="size-3 text-primary" />
          {vehicle.seat_capacity} kursi
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
        <div className="space-y-2.5">
          <h3 className="line-clamp-2 text-sm leading-snug font-extrabold text-foreground">
            {vehicle.name}
          </h3>

          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl border border-border/60 bg-muted/35 p-2.5 text-[11px]">
            <div>
              <dt className="text-muted-foreground">Kapasitas</dt>
              <dd className="font-bold text-foreground tabular-nums">
                {vehicle.seat_capacity} Kursi
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Tipe Armada</dt>
              <dd className="truncate font-bold text-foreground">
                {vehicle.vehicle_type.name}
              </dd>
            </div>
          </dl>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            onOpenGallery(vehicle);
          }}
          className="h-10 w-full gap-1.5 rounded-xl text-xs font-semibold sm:h-9"
        >
          <Images className="size-3.5 text-primary" />
          <span>Galeri Foto</span>
        </Button>
      </div>
    </article>
  );
}
