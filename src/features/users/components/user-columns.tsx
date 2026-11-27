"use client";

import type { DataTableColumnDef } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import type { User } from "@/types/domain.types";
import { formatDateId } from "@/utils/date";

export function buildUserColumns(): DataTableColumnDef<User>[] {
  return [
    {
      accessorKey: "name",
      header: "Pengguna",
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="truncate font-bold text-foreground">
            {row.original.name}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {row.original.email}
          </p>
        </div>
      ),
    },
    {
      id: "roles",
      header: "Role",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1.5">
          {row.original.roles.length > 0 ? (
            row.original.roles.map((role) => (
              <StatusBadge key={role} status={role} showDot={false} />
            ))
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </div>
      ),
    },
    {
      accessorKey: "created_at",
      header: "Dibuat",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {formatDateId(row.original.created_at)}
        </span>
      ),
    },
  ];
}
