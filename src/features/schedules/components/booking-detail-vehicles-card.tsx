"use client";

import { Bus, FileDown } from "lucide-react";
import { MoneyText } from "@/components/ui/money-text";
import { SectionCard } from "@/components/ui/section-card";
import { cn } from "@/lib/utils";
import type { Booking, BookingVehicle } from "@/types/domain.types";
import { toDateOnly } from "@/utils/date";

interface BookingDetailVehiclesCardProps {
  booking: Booking;
  highlightVehicleId?: number | null;
}

function renderVehiclePricing(bv: BookingVehicle): React.JSX.Element | null {
  const price = bv.price ?? 0;
  const dp = bv.dp_amount ?? 0;
  const settlement = bv.settlement_amount ?? 0;
  if (price <= 0 && dp <= 0 && settlement <= 0) return null;

  return (
    <div className="shrink-0 text-right tabular-nums">
      <MoneyText amount={price} className="block text-xs font-bold text-foreground" />
      <span className="block text-[10px] text-muted-foreground">
        DP <MoneyText amount={dp} />
        {settlement > 0 ? (
          <>
            {" "}
            · Lunas <MoneyText amount={settlement} />
          </>
        ) : null}
      </span>
    </div>
  );
}

function renderVehicleItem(params: {
  bookingId: number;
  startYmd: string;
  bv: BookingVehicle;
  isConfirmed: boolean;
  isHighlighted: boolean;
}): React.JSX.Element {
  const { bookingId, startYmd, bv, isConfirmed, isHighlighted } = params;
  const missingDriver = isConfirmed && !bv.driver;

  return (
    <div
      key={bv.id}
      className={cn(
        "space-y-1.5 rounded-xl border p-2.5 transition-colors",
        isHighlighted
          ? "border-primary/40 bg-primary/5"
          : "border-border bg-muted/20"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Bus className="size-3.5 shrink-0 text-primary" />
          <span className="truncate text-xs font-extrabold text-foreground">
            {bv.vehicle.name}
          </span>
          {bv.vehicle.plate_number ? (
            <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
              {bv.vehicle.plate_number}
            </span>
          ) : null}
        </div>
        {isConfirmed ? (
          <a
            href={`/api/bookings/${bookingId}/spj/${bv.vehicle.id}/pdf?date=${startYmd}`}
            download
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-2 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <FileDown className="size-3 text-primary" />
            <span>SPJ PDF</span>
          </a>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-1.5 text-[11px]">
        <div className="space-y-0.5 text-muted-foreground">
          <p className="flex flex-wrap items-center gap-1">
            <span>Driver:</span>
            {missingDriver ? (
              <span className="inline-flex rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                Belum ditugaskan
              </span>
            ) : (
              <strong className="text-foreground">
                {bv.driver?.name ?? "—"}
              </strong>
            )}
          </p>
          <p>
            Kondektur:{" "}
            <strong className="text-foreground">{bv.kondektur?.name ?? "—"}</strong>
          </p>
        </div>

        {renderVehiclePricing(bv)}
      </div>
    </div>
  );
}

/** Compact assigned vehicles, crew summary, and per-unit SPJ download list. */
export function BookingDetailVehiclesCard({
  booking,
  highlightVehicleId,
}: BookingDetailVehiclesCardProps): React.JSX.Element {
  const startYmd = toDateOnly(booking.start_date);
  const isConfirmed = booking.status === "confirmed";

  return (
    <SectionCard
      title="Armada & Kru"
      icon={Bus}
      action={
        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground tabular-nums">
          {booking.vehicles.length} unit
        </span>
      }
      className="p-3 sm:p-3.5"
    >
      <div className="space-y-2">
        {booking.vehicles.map((bv) =>
          renderVehicleItem({
            bookingId: booking.id,
            startYmd,
            bv,
            isConfirmed,
            isHighlighted: highlightVehicleId === bv.vehicle.id,
          })
        )}
      </div>
    </SectionCard>
  );
}
