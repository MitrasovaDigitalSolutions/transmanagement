"use client";

import {
  AlertTriangle,
  Bus,
  CalendarDays,
  Clock,
  MapPin,
  User,
  UserCheck,
} from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import type { DataTableColumnDef } from "@/components/ui/data-table";
import { MoneyText } from "@/components/ui/money-text";
import type { Booking } from "@/types/domain.types";
import { formatDateId, toDateOnly, toTime } from "@/utils/date";

const COMPACT_CELL = {
  headerClassName: "px-3",
  cellClassName: "px-3 py-2",
};

function buildSelectColumn(selection: {
  selectedIds: Set<number>;
  onToggle: (id: number) => void;
}): DataTableColumnDef<Booking> {
  return {
    id: "select",
    header: "",
    meta: {
      headerClassName: "w-9 px-2.5",
      cellClassName: "w-9 px-2.5 py-2",
    },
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

function getCrewSummary(booking: Booking): { text: string; missing: boolean } {
  const hasMissing =
    booking.status === "confirmed" && booking.vehicles.some((bv) => !bv.driver);
  if (hasMissing) {
    return { text: "Driver kosong", missing: true };
  }
  const drivers = booking.vehicles
    .map((bv) => bv.driver?.name)
    .filter((name): name is string => Boolean(name));
  if (drivers.length === 0) return { text: "—", missing: false };
  const unique = Array.from(new Set(drivers));
  return {
    text: `${unique.slice(0, 2).join(", ")}${unique.length > 2 ? ` +${unique.length - 2}` : ""}`,
    missing: false,
  };
}

function renderTripCell(b: Booking): React.JSX.Element {
  const start = toDateOnly(b.start_date);
  const end = toDateOnly(b.end_date) || start;
  const dateLabel =
    start === end
      ? formatDateId(start, "d MMM yyyy")
      : `${formatDateId(start, "d MMM")} – ${formatDateId(end, "d MMM yyyy")}`;
  const timeStr = toTime(b.departure_time);
  const routeText = b.destination ?? b.pickup_point ?? "—";

  return (
    <div className="max-w-[210px] min-w-0 space-y-0.5">
      <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-foreground">
        <CalendarDays className="size-3 shrink-0 text-primary" />
        <span className="truncate">{dateLabel}</span>
      </p>
      <p
        title={routeText}
        className="flex items-center gap-1.5 truncate text-[11px] text-muted-foreground"
      >
        {timeStr ? (
          <span className="inline-flex shrink-0 items-center gap-1 font-mono font-medium text-foreground/85">
            <Clock className="size-3 text-muted-foreground/80" />
            <span>{timeStr}</span>
          </span>
        ) : null}
        <span className="inline-flex min-w-0 items-center gap-1 truncate">
          <MapPin className="size-3 shrink-0 text-muted-foreground/80" />
          <span className="truncate">{routeText}</span>
        </span>
      </p>
    </div>
  );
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
      meta: COMPACT_CELL,
      cell: ({ row }) => {
        const b = row.original;
        return (
          <div className="max-w-[170px] min-w-0 space-y-0.5">
            <p className="truncate text-xs font-bold text-foreground">
              {b.customer_name}
            </p>
            <p className="truncate font-mono text-[10px] text-muted-foreground">
              {b.booking_code ?? `#${b.id}`}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "start_date",
      header: "Perjalanan",
      meta: COMPACT_CELL,
      cell: ({ row }) => renderTripCell(row.original),
    },
    {
      id: "vehicles",
      header: "Armada",
      meta: COMPACT_CELL,
      cell: ({ row }) => {
        const b = row.original;
        const crew = getCrewSummary(b);
        return (
          <div className="max-w-[190px] min-w-0 space-y-0.5">
            <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-foreground">
              <Bus className="size-3 shrink-0 text-primary" />
              <span className="truncate">{formatVehiclesSummary(b)}</span>
            </p>
            <p
              className={
                crew.missing
                  ? "flex items-center gap-1.5 truncate text-[11px] font-semibold text-amber-600 dark:text-amber-400"
                  : "flex items-center gap-1.5 truncate text-[11px] text-muted-foreground"
              }
            >
              {crew.missing ? (
                <AlertTriangle className="size-3 shrink-0" />
              ) : (
                <User className="size-3 shrink-0 text-muted-foreground/80" />
              )}
              <span className="truncate">{crew.text}</span>
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "total_price",
      header: "Tagihan",
      meta: {
        headerClassName: "px-3",
        cellClassName: "px-3 py-2 whitespace-nowrap",
      },
      cell: ({ row }) => {
        const b = row.original;
        const hasPrice =
          b.total_price > 0 || b.dp_amount > 0 || (b.settlement_amount ?? 0) > 0;
        if (!hasPrice) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <div className="flex items-center gap-1.5">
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
      id: "marketing",
      header: "Marketing",
      meta: COMPACT_CELL,
      cell: ({ row }) => (
        <span className="inline-flex max-w-[120px] items-center gap-1.5 truncate text-xs font-medium text-foreground">
          <UserCheck className="size-3 shrink-0 text-muted-foreground/80" />
          <span className="truncate">{row.original.marketing?.name ?? "—"}</span>
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      meta: {
        headerClassName: "px-3",
        cellClassName: "px-3 py-2 whitespace-nowrap",
      },
      cell: ({ row }) => <StatusChip status={row.original.status} />,
    },
  ];
}
