"use client";

import { Bus } from "lucide-react";
import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { SmartImage } from "@/components/shared/smart-image";
import { Badge } from "@/components/ui/badge";
import type { DataTableColumnDef } from "@/components/ui/data-table";
import { DataTable } from "@/components/ui/data-table";
import type { DailyScheduleItem } from "@/types/domain.types";
import { toTime } from "@/utils/date";
import { toStorageProxyUrl } from "@/utils/media";

interface DailyScheduleTableProps {
  items: DailyScheduleItem[];
  onSelect: (item: DailyScheduleItem) => void;
}

const COLUMNS: DataTableColumnDef<DailyScheduleItem>[] = [
  {
    id: "vehicle",
    header: "Kendaraan",
    cell: ({ row }) => {
      const v = row.original.vehicle;
      const thumb = toStorageProxyUrl(v.thumbnail_url);
      return (
        <div className="flex items-center gap-2.5">
          {thumb ? (
            <SmartImage
              src={thumb}
              alt={v.name}
              width={40}
              height={40}
              className="size-10 shrink-0 rounded-xl border border-border object-cover"
            />
          ) : (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground">
              <Bus className="size-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-foreground">
              {v.code} · <span className="font-mono">{v.plate_number}</span>
            </p>
            <p className="max-w-[180px] truncate text-[11px] text-muted-foreground">
              {v.name}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    id: "type",
    header: "Tipe",
    cell: ({ row }) => (
      <Badge variant="outline">
        {row.original.vehicle.vehicle_type?.name ?? "—"}
      </Badge>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <div className="flex flex-col items-start gap-0.5">
        <ScheduleStatusBadge status={row.original.status} />
        {!row.original.is_recorded ? (
          <span className="text-[10px] text-muted-foreground">
            belum dicatat
          </span>
        ) : null}
      </div>
    ),
  },
  {
    id: "time",
    header: "Jam",
    cell: ({ row }) => (
      <span className="font-mono font-semibold text-foreground">
        {toTime(row.original.schedule?.departure_time) || "—"}
      </span>
    ),
  },
  {
    id: "destination",
    header: "Tujuan",
    cell: ({ row }) => (
      <span className="font-medium text-foreground">
        {row.original.schedule?.destination ?? "—"}
      </span>
    ),
  },
  {
    id: "crew",
    header: "Awak Bertugas",
    cell: ({ row }) => {
      const s = row.original.schedule;
      if (!s?.driver && !s?.kondektur) {
        return <span className="text-muted-foreground">—</span>;
      }
      return (
        <div className="space-y-0.5 text-[11px]">
          {s.driver ? (
            <p>
              <span className="text-muted-foreground">Driver:</span>{" "}
              <strong className="text-foreground">{s.driver.name}</strong>
            </p>
          ) : null}
          {s.kondektur ? (
            <p>
              <span className="text-muted-foreground">Kondektur:</span>{" "}
              <strong className="text-foreground">{s.kondektur.name}</strong>
            </p>
          ) : null}
        </div>
      );
    },
  },
];

export function DailyScheduleTable({
  items,
  onSelect,
}: DailyScheduleTableProps): React.JSX.Element {
  return (
    <DataTable
      columns={COLUMNS}
      data={items}
      getRowId={(row) => String(row.vehicle.id)}
      defaultPageSize={50}
      showActionColumn={false}
      onRowClick={onSelect}
      emptyTitle="Tidak ada kendaraan"
      emptyDescription="Tidak ada unit armada yang cocok dengan filter harian ini."
    />
  );
}
