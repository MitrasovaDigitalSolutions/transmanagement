"use client";

import { Bus, CalendarRange, Images, Users } from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";
import { PublicWhatsAppButton } from "@/features/public-schedules/components/public-whatsapp-button";
import { buildPublicWhatsAppUrl } from "@/features/public-schedules/utils/public-whatsapp";
import type { PublicVehicle } from "@/types/domain.types";
import { toStorageProxyUrl } from "@/utils/media";

interface PublicAvailableVehicleCardProps {
  vehicle: PublicVehicle;
  from?: string;
  to?: string;
  totalDays: number;
  companyName?: string;
  companyPhone?: string | null;
  onInspectCalendar: (vehicleId: number) => void;
  onOpenGallery?: (vehicle: PublicVehicle) => void;
}

export function PublicAvailableVehicleCard({
  vehicle,
  from = "",
  to = "",
  totalDays,
  companyName = "Mitra Trans",
  companyPhone = null,
  onInspectCalendar,
  onOpenGallery,
}: PublicAvailableVehicleCardProps): React.JSX.Element {
  const thumb = toStorageProxyUrl(vehicle.thumbnail_url);
  const waUrl = from
    ? buildPublicWhatsAppUrl(companyPhone, {
        source: "availability",
        companyName,
        vehicle,
        from,
        to: to || from,
        totalDays,
      })
    : null;

  return (
    <article className="flex flex-col justify-between gap-3 overflow-hidden rounded-2xl border border-border border-l-4 border-l-emerald-500 bg-card p-3.5 shadow-2xs transition-colors hover:border-primary/40">
      <div className="flex min-w-0 items-start gap-3">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
          {thumb ? (
            <SmartImage
              src={thumb}
              alt={vehicle.name}
              fill
              sizes="56px"
              className="object-cover"
              fallback={<Bus className="size-6 text-muted-foreground" />}
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <Bus className="size-6" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <StatusChip
              status="ready"
              label={`Tersedia${totalDays > 1 ? ` · ${totalDays} hari` : ""}`}
            />
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-bold text-foreground tabular-nums">
              <Users className="size-3 text-primary" />
              {vehicle.seat_capacity} kursi
            </span>
          </div>

          <h3 className="truncate text-sm font-extrabold text-foreground">
            {vehicle.name}
          </h3>

          <p className="truncate text-[11px] text-muted-foreground">
            {vehicle.vehicle_type.name}
            {vehicle.year ? ` · Tahun ${vehicle.year}` : ""}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-border/60 pt-2.5">
        <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
          Bebas jadwal pada rentang tanggal dipilih
        </span>

        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
          {onOpenGallery ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => { onOpenGallery(vehicle); }}
              className="h-9 gap-1.5 rounded-xl px-2.5 text-xs font-semibold sm:h-8 sm:rounded-lg sm:text-[11px]"
            >
              <Images className="size-3.5 shrink-0 text-primary" />
              <span>Galeri</span>
            </Button>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => { onInspectCalendar(vehicle.id); }}
            className="h-9 gap-1.5 rounded-xl px-2.5 text-xs font-semibold sm:h-8 sm:rounded-lg sm:text-[11px]"
          >
            <CalendarRange className="size-3.5 shrink-0" />
            <span>Lihat Kalender</span>
          </Button>

          <PublicWhatsAppButton
            href={waUrl}
            label="Pesan WA"
            className="col-span-2 sm:col-span-1"
          />
        </div>
      </div>
    </article>
  );
}
