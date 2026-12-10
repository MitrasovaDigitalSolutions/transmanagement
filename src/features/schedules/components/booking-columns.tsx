"use client";

import { StatusChip } from "@/components/domain/status-chip";
import type { DataTableColumnDef } from "@/components/ui/data-table";
import { MoneyText } from "@/components/ui/money-text";
import type { Booking } from "@/types/domain.types";
import { formatDateId, toDateOnly, toTime } from "@/utils/date";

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
          onClick={(e) => {
            e.stopPropagation();
          }}
          onChange={() => {
            selection.onToggle(b.id);
          }}
          className="size-4 cursor-pointer rounded border-border accent-primary"
        />
      );
    },
  };
}

function formatVehiclesSummary(booking: Booking): string {
  const names = booking.vehicles.map((bv) => bv.vehicle.name);
  if (names.length <= 2) return names.join(", ");
  return `${names.slice(0, 2).join(", ")} +${names.length - 2}`;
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
      header: "Pemesan",
      cell: ({ row }) => {
        const b = row.original;
        const metaParts = [
          b.booking_code ?? `#${b.id}`,
          b.marketing ? b.marketing.name : null,
        ].filter(Boolean);

        return (
          <div className="min-w-0 space-y-0.5">
            <p className="truncate text-xs font-bold text-foreground">
              {b.customer_name}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {metaParts.join(" · ")}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "start_date",
      header: "Perjalanan & Armada",
      cell: ({ row }) => {
        const b = row.original;
        const start = toDateOnly(b.start_date);
        const end = toDateOnly(b.end_date) || start;
        const dateLabel =
          start === end
            ? formatDateId(start, "d MMM yyyy")
            : `${formatDateId(start, "d MMM")} – ${formatDateId(end, "d MMM yyyy")}`;
        const timeStr = toTime(b.departure_time);
        const routeParts = [
          dateLabel,
          timeStr ? `${timeStr} WIB` : null,
          b.destination,
        ].filter(Boolean);

        return (
          <div className="max-w-[280px] min-w-0 space-y-0.5">
            <p className="truncate text-xs font-semibold text-foreground">
              {routeParts.join(" · ")}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {formatVehiclesSummary(b)}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "total_price",
      header: "Pembayaran",
      cell: ({ row }) => {
        const b = row.original;
        const hasPrice =
          b.total_price > 0 || b.dp_amount > 0 || (b.settlement_amount ?? 0) > 0;
        if (!hasPrice) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <div className="flex items-center gap-2">
            <MoneyText
              amount={b.total_price}
              className="text-xs font-bold text-foreground"
            />
            <StatusChip status={b.payment_status} />
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusChip status={row.original.status} />,
    },
  ];
}
