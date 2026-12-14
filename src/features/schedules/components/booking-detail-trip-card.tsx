"use client";

import { Bus, Calendar } from "lucide-react";
import { SectionCard } from "@/components/ui/section-card";
import type { Booking, Vehicle } from "@/types/domain.types";
import { formatDateFullId, formatDateId, toDateOnly, toTime } from "@/utils/date";

interface BookingDetailTripCardProps {
  booking: Booking;
  contextVehicle?: Vehicle | null;
  contextDateYmd?: string;
}

function getDayCount(startYmd: string, endYmd: string): number {
  const start = new Date(`${startYmd}T00:00:00`);
  const end = new Date(`${endYmd}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  return Math.max(1, Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1);
}

function renderTripField(
  label: string,
  value: string,
  spanFull = false
): React.JSX.Element {
  return (
    <div className={spanFull ? "col-span-2 min-w-0" : "min-w-0"}>
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-xs font-semibold text-foreground">{value}</p>
    </div>
  );
}

/** Compact 2-column trip details card inside BookingDetailView. */
export function BookingDetailTripCard({
  booking,
  contextVehicle,
  contextDateYmd,
}: BookingDetailTripCardProps): React.JSX.Element {
  const start = toDateOnly(booking.start_date);
  const end = toDateOnly(booking.end_date) || start;
  const days = getDayCount(start, end);
  const dateLabel =
    start === end
      ? formatDateId(start, "d MMMM yyyy")
      : `${formatDateId(start, "d MMM")} – ${formatDateId(end, "d MMM yyyy")}`;
  const timeStr = toTime(booking.departure_time);

  const headerPills = (
    <div className="flex shrink-0 items-center gap-1.5">
      {contextVehicle && contextDateYmd ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
          <Bus className="size-3" />
          <span>{contextVehicle.name}</span>
        </span>
      ) : null}
      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground tabular-nums">
        {days} hari
      </span>
    </div>
  );

  return (
    <SectionCard
      title="Rincian Perjalanan"
      icon={Calendar}
      action={headerPills}
      className="p-3 sm:p-3.5"
    >
      <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
        {renderTripField("Tanggal Trip", dateLabel)}
        {renderTripField("Jam Berangkat", timeStr ? `${timeStr} WIB` : "Belum ditentukan")}
        {renderTripField("Tujuan", booking.destination ?? "Belum ditentukan")}
        {renderTripField("Titik Jemput", booking.pickup_point ?? "—")}
        {booking.passenger_count
          ? renderTripField("Penumpang", `${booking.passenger_count} orang`)
          : null}
        {contextVehicle && contextDateYmd
          ? renderTripField("Tanggal Dipilih", formatDateFullId(contextDateYmd))
          : null}
      </div>
    </SectionCard>
  );
}
