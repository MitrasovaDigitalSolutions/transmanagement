"use client";

import { Bus } from "lucide-react";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import type { DataTableColumnDef } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Vehicle } from "@/types/domain.types";
import { toStorageProxyUrl } from "@/utils/media";

export function buildVehicleColumns(): DataTableColumnDef<Vehicle>[] {
  return [
    {
      accessorKey: "code",
      header: "Unit",
      cell: ({ row }) => {
        const item = row.original;
        const thumb = toStorageProxyUrl(item.thumbnail_url);
        return (
          <div className="flex items-center gap-3">
            {thumb ? (
              <SmartImage
                src={thumb}
                alt={item.name}
                width={44}
                height={44}
                className="size-11 shrink-0 rounded-xl border border-border object-cover"
              />
            ) : (
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground">
                <Bus className="size-5" />
              </div>
            )}
            <div className="min-w-0">
              <p className="font-bold text-foreground">{item.code}</p>
              <p className="max-w-[200px] truncate text-[11px] text-muted-foreground">
                {item.name}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "plate_number",
      header: "No. Polisi",
      cell: ({ row }) => (
        <span className="rounded-lg border border-border bg-muted/60 px-2 py-1 font-mono text-[11px] font-bold text-foreground">
          {row.original.plate_number}
        </span>
      ),
    },
    {
      id: "vehicle_type",
      accessorFn: (row) => row.vehicle_type?.name ?? "",
      header: "Tipe",
      cell: ({ row }) => (
        <Badge variant="outline">
          {row.original.vehicle_type?.name ?? "—"}
        </Badge>
      ),
    },
    {
      accessorKey: "seat_capacity",
      header: "Kapasitas",
      meta: { cellClassName: "tabular-nums" },
      cell: ({ row }) => <span>{row.original.seat_capacity} kursi</span>,
    },
    {
      accessorKey: "year",
      header: "Tahun",
      meta: { cellClassName: "tabular-nums" },
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.year ?? "—"}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ];
}
