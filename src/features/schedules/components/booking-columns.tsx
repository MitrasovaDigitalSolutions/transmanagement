"use client";

import { CalendarDays, MapPin, Phone } from "lucide-react";
import type { DataTableColumnDef } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Booking } from "@/types/domain.types";
import { formatDateId, toDateOnly, toTime } from "@/utils/date";
import { formatRupiah } from "@/utils/format";

function buildSelectColumn(selection: {
  selectedIds: Set<number>;
  onToggle: (id: number) => void;
}): DataTableColumnDef<Booking> {
  return {
    id: "select",
    header: "",
    cell: ({ row }) => {
      const b = row.original;
      const settleable =
        b.status === "confirmed" &&
        b.total_price > 0 &&
        b.payment_status !== "paid";
      if (!settleable) return null;
      return (
        <input
          type="checkbox"
          aria-label={`Pilih booking ${b.booking_code ?? b.id}`}
          checked={selection.selectedIds.has(b.id)}
          onClick={(e) => { e.stopPropagation(); }}
          onChange={() => { selection.onToggle(b.id); }}
          className="size-4 cursor-pointer rounded border-border accent-primary"
        />
      );
    },
  };
}

export function buildBookingColumns(selection?: {
  selectedIds: Set<number>;
  onToggle: (id: number) => void;
}): DataTableColumnDef<Booking>[] {
  const selectCol = selection ? [buildSelectColumn(selection)] : [];

  return [
    ...selectCol,
    {
      accessorKey: "customer_name",
      header: "Booking & Customer",
      cell: ({ row }) => {
        const b = row.original;
        const hasPhone = Boolean(b.customer_phone && b.customer_phone !== "-");
        return (
          <div className="min-w-0 space-y-0.5">
            <p className="font-mono text-[11px] font-bold text-primary">
              {b.booking_code ?? `#${b.id}`}
            </p>
            <p className="truncate text-xs font-bold text-foreground">
              {b.customer_name}
            </p>
            {hasPhone ? (
              <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Phone className="size-3" />
                <span>{b.customer_phone}</span>
              </p>
            ) : null}
          </div>
        );
      },
    },
    {
      accessorKey: "start_date",
      header: "Jadwal & Rute",
      cell: ({ row }) => {
        const b = row.original;
        const start = toDateOnly(b.start_date);
        const end = toDateOnly(b.end_date) || start;
        const dateLabel =
          start === end
            ? formatDateId(start, "d MMM yyyy")
            : `${formatDateId(start, "d MMM")} – ${formatDateId(end, "d MMM yyyy")}`;
        const timeStr = toTime(b.departure_time);
        return (
          <div className="min-w-0 space-y-0.5">
            <p className="flex items-center gap-1 text-xs font-semibold text-foreground">
              <CalendarDays className="size-3.5 shrink-0 text-primary" />
              <span>{dateLabel}</span>
              {timeStr ? (
                <span className="font-mono text-[11px] text-muted-foreground">
                  · {timeStr}
                </span>
              ) : null}
            </p>
            {b.destination ? (
              <p className="flex max-w-[210px] items-center gap-1 truncate text-[11px] text-muted-foreground">
                <MapPin className="size-3 shrink-0" />
                <span className="truncate">{b.destination}</span>
              </p>
            ) : null}
          </div>
        );
      },
    },
    {
      id: "vehicles",
      header: "Armada",
      cell: ({ row }) => {
        const b = row.original;
        return (
          <div className="flex max-w-[180px] flex-wrap gap-1">
            {b.vehicles.map((bv) => (
              <span
                key={bv.id}
                className="rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground"
              >
                {bv.vehicle.code}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      id: "marketing",
      header: "Marketing",
      cell: ({ row }) => (
        <span className="text-xs font-medium text-foreground">
          {row.original.marketing?.name ?? "—"}
        </span>
      ),
    },
    {
      accessorKey: "total_price",
      header: "Pembayaran",
      cell: ({ row }) => {
        const b = row.original;
        const hasPrice = b.total_price > 0 || b.dp_amount > 0;
        if (!hasPrice) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <div className="space-y-1">
            <p className="font-mono text-xs font-bold text-foreground">
              {formatRupiah(b.total_price)}
            </p>
            <StatusBadge status={b.payment_status} />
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
