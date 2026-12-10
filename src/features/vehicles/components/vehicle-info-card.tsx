"use client";

import { Bus, CalendarRange, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { StatusChip } from "@/components/domain/status-chip";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import type { Vehicle } from "@/types/domain.types";

interface VehicleInfoCardProps {
  vehicle: Vehicle;
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function VehicleInfoCard({
  vehicle,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
}: VehicleInfoCardProps): React.JSX.Element {
  return (
    <SectionCard
      title="Informasi Armada"
      icon={Bus}
      action={<StatusChip status={vehicle.status} />}
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5 border-b border-border/70 pb-3">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-base font-extrabold text-foreground">
            {vehicle.name}
          </h2>
          <p className="text-[11px] text-muted-foreground">
            <span className="font-mono font-semibold text-foreground/85">
              {vehicle.plate_number}
            </span>
            {" · "}
            <span>Kode: {vehicle.code}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            render={<Link href={`/schedules?vehicle_id=${vehicle.id}`} />}
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-xl px-2.5 text-xs font-semibold"
          >
            <CalendarRange className="size-3.5" />
            <span>Kalender</span>
          </Button>
          {canUpdate ? (
            <Button
              type="button"
              size="sm"
              onClick={onEdit}
              className="h-8 gap-1.5 rounded-xl px-3 text-xs font-semibold"
            >
              <Pencil className="size-3.5" />
              <span>Edit</span>
            </Button>
          ) : null}
          {canDelete ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={onDelete}
              className="h-8 gap-1.5 rounded-xl px-2.5 text-xs font-semibold"
            >
              <Trash2 className="size-3.5" />
              <span>Hapus</span>
            </Button>
          ) : null}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 rounded-xl border border-border/70 bg-muted/25 p-3 text-xs sm:grid-cols-4">
        <div>
          <dt className="text-[11px] text-muted-foreground">Kapasitas</dt>
          <dd className="mt-0.5 font-bold text-foreground tabular-nums">
            {vehicle.seat_capacity} kursi
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted-foreground">Tahun</dt>
          <dd className="mt-0.5 font-bold text-foreground tabular-nums">
            {vehicle.year ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted-foreground">Tipe</dt>
          <dd className="mt-0.5 truncate font-bold text-foreground">
            {vehicle.vehicle_type?.name ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted-foreground">No. Polisi</dt>
          <dd className="mt-0.5 truncate font-mono font-bold text-foreground">
            {vehicle.plate_number}
          </dd>
        </div>
      </dl>

      {vehicle.notes ? (
        <div className="rounded-xl border border-border/70 bg-muted/20 px-3 py-2 text-xs">
          <p className="text-[11px] text-muted-foreground">Catatan</p>
          <p className="mt-0.5 whitespace-pre-line text-foreground/90">
            {vehicle.notes}
          </p>
        </div>
      ) : null}
    </SectionCard>
  );
}
