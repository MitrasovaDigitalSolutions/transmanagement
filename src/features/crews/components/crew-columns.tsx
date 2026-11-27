"use client";

import { Phone, User } from "lucide-react";
import { CrewTypeBadge } from "@/components/domain/crew-type-badge";
import { ExpiryBadge } from "@/components/domain/expiry-badge";
import type { DataTableColumnDef } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import type { Crew } from "@/types/domain.types";
import { getExpiryState } from "@/utils/date";

export function buildCrewColumns(): DataTableColumnDef<Crew>[] {
  return [
    {
      accessorKey: "name",
      header: "Nama Crew",
      cell: ({ row }) => {
        const crew = row.original;
        const simState =
          crew.type === "driver" ? getExpiryState(crew.sim_expires_at) : null;
        return (
          <div
            className={cn(
              "flex items-center gap-2.5 pl-1",
              simState === "expired" && "border-l-3 border-rose-500 pl-2",
              simState === "soon" && "border-l-3 border-amber-500 pl-2"
            )}
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <User className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-bold text-foreground">{crew.name}</p>
              <p className="truncate font-mono text-[11px] text-muted-foreground">
                {crew.nik ?? "NIK belum diisi"}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "type",
      header: "Posisi",
      cell: ({ row }) => <CrewTypeBadge type={row.original.type} />,
    },
    {
      accessorKey: "phone",
      header: "Telepon",
      cell: ({ row }) =>
        row.original.phone ? (
          <span className="inline-flex items-center gap-1.5 text-foreground/90">
            <Phone className="size-3.5 text-muted-foreground" />
            {row.original.phone}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "sim",
      header: "Data SIM",
      cell: ({ row }) => {
        const crew = row.original;
        if (crew.type !== "driver") {
          return <span className="text-muted-foreground">Tidak wajib</span>;
        }
        return (
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-semibold text-foreground">
              SIM {crew.sim_type ?? "—"} · {crew.sim_number ?? "—"}
            </p>
            <ExpiryBadge expiresAt={crew.sim_expires_at} />
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ];
}
