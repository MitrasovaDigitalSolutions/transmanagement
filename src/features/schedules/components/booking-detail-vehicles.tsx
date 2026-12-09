"use client";

import { Bus, FileDown } from "lucide-react";
import type { Booking } from "@/types/domain.types";
import { toDateOnly } from "@/utils/date";
import { formatRupiah } from "@/utils/format";

interface BookingDetailVehiclesProps {
  booking: Booking;
}

export function BookingDetailVehicles({
  booking,
}: BookingDetailVehiclesProps): React.JSX.Element {
  const start = toDateOnly(booking.start_date);
  const isConfirmed = booking.status === "confirmed";

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
        Armada ({booking.vehicles.length} Unit)
      </p>
      {booking.vehicles.map((bv) => (
        <div
          key={bv.id}
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-2.5"
        >
          <div className="min-w-0 space-y-0.5">
            <p className="flex items-center gap-1.5 font-bold text-foreground">
              <Bus className="size-3.5 text-primary" />
              <span>
                {bv.vehicle.code} · {bv.vehicle.name}
              </span>
            </p>
            <p className="text-[11px] text-muted-foreground">
              Driver: {bv.driver?.name ?? "—"} · Kondektur:{" "}
              {bv.kondektur?.name ?? "—"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {bv.price && bv.price > 0 ? (
              <div className="text-right font-mono text-[11px]">
                <p className="font-bold text-foreground">{formatRupiah(bv.price)}</p>
                {bv.dp_amount && bv.dp_amount > 0 ? (
                  <p className="text-[10px] text-muted-foreground">
                    DP {formatRupiah(bv.dp_amount)}
                  </p>
                ) : null}
              </div>
            ) : null}
            {isConfirmed ? (
              <a
                href={`/api/bookings/${booking.id}/spj/${bv.vehicle.id}/pdf?date=${start}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 px-2 py-1 text-[11px] font-semibold text-foreground hover:bg-muted"
              >
                <FileDown className="size-3 text-primary" />
                <span>SPJ</span>
              </a>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
