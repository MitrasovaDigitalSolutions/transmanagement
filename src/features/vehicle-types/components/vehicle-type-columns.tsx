"use client";

import { Bus, Tags } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DataTableColumnDef } from "@/components/ui/data-table";
import type { VehicleTypeWithCount } from "@/features/vehicle-types/repositories/vehicle-types.repository";

export function buildVehicleTypeColumns(): DataTableColumnDef<VehicleTypeWithCount>[] {
  return [
    {
      accessorKey: "name",
      header: "Nama Tipe",
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Tags className="size-4" />
          </div>
          <span className="font-bold text-foreground">{row.original.name}</span>
        </div>
      ),
    },
    {
      accessorKey: "description",
      header: "Deskripsi",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.description ?? "—"}
        </span>
      ),
    },
    {
      accessorKey: "vehicle_count",
      header: "Jumlah Unit",
      meta: { headerClassName: "w-32", cellClassName: "tabular-nums" },
      cell: ({ row }) => (
        <Badge variant="secondary" className="gap-1.5">
          <Bus className="size-3 text-primary" />
          <span>{row.original.vehicle_count} unit</span>
        </Badge>
      ),
    },
  ];
}
