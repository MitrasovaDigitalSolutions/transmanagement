"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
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
    <Card className="rounded-2xl border border-border bg-card p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-extrabold text-primary">
              {vehicle.code}
            </span>
            <StatusBadge status={vehicle.status} />
            {vehicle.vehicle_type ? (
              <Badge variant="outline">{vehicle.vehicle_type.name}</Badge>
            ) : null}
          </div>
          <h2 className="text-lg font-extrabold text-foreground">
            {vehicle.name}
          </h2>
          <p className="font-mono text-xs font-semibold text-muted-foreground">
            {vehicle.plate_number}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            render={<Link href={`/schedules?vehicle_id=${vehicle.id}`} />}
            variant="outline"
            size="sm"
            className="h-8 rounded-lg text-xs"
          >
            Lihat Kalender
          </Button>
          {canUpdate ? (
            <Button
              type="button"
              size="sm"
              onClick={onEdit}
              className="h-8 gap-1.5 rounded-lg text-xs"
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
              className="h-8 gap-1.5 rounded-lg text-xs"
            >
              <Trash2 className="size-3.5" />
              <span>Hapus</span>
            </Button>
          ) : null}
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">Kapasitas Kursi</dt>
          <dd className="mt-0.5 font-bold text-foreground">
            {vehicle.seat_capacity} kursi
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Tahun Pembuatan</dt>
          <dd className="mt-0.5 font-bold text-foreground">
            {vehicle.year ?? "—"}
          </dd>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-muted-foreground">Tipe Armada</dt>
          <dd className="mt-0.5 font-bold text-foreground">
            {vehicle.vehicle_type?.name ?? "—"}
          </dd>
        </div>
        <div className="col-span-2 sm:col-span-3">
          <dt className="text-muted-foreground">Catatan</dt>
          <dd className="mt-1 whitespace-pre-line text-foreground/90">
            {vehicle.notes ?? "Tidak ada catatan tambahan."}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
