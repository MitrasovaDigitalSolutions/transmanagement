"use client";

import { Bus, ChevronRight, Users } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/feedback/empty-state";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Vehicle } from "@/types/domain.types";
import { toStorageProxyUrl } from "@/utils/media";

interface VehicleCardListProps {
  vehicles: Vehicle[];
}

export function VehicleCardList({
  vehicles,
}: VehicleCardListProps): React.JSX.Element {
  if (vehicles.length === 0) {
    return (
      <EmptyState
        icon={<Bus className="size-6" />}
        title="Belum ada kendaraan"
        description="Tidak ada unit armada yang sesuai dengan filter saat ini."
      />
    );
  }

  return (
    <div className="space-y-3">
      {vehicles.map((vehicle) => {
        const thumb = toStorageProxyUrl(vehicle.thumbnail_url);
        return (
          <Link
            key={vehicle.id}
            href={`/vehicles/${vehicle.id}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs transition-colors active:bg-muted/60"
          >
            <div className="flex min-w-0 items-center gap-3">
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

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-extrabold text-foreground">
                    {vehicle.code}
                  </span>
                  <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground">
                    {vehicle.plate_number}
                  </span>
                  <StatusBadge status={vehicle.status} className="text-[10px]" />
                </div>
                <p className="truncate text-xs font-medium text-foreground/90">
                  {vehicle.name}
                </p>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  {vehicle.vehicle_type ? (
                    <Badge variant="outline" className="text-[10px]">
                      {vehicle.vehicle_type.name}
                    </Badge>
                  ) : null}
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-3" />
                    {vehicle.seat_capacity} kursi
                  </span>
                </div>
              </div>
            </div>

            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        );
      })}
    </div>
  );
}
