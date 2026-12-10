"use client";

import { Bus, Calendar, Clock, MapPin, Navigation, Users } from "lucide-react";
import { InfoRow } from "@/components/ui/info-row";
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

  return (
    <SectionCard
      title="Rincian Perjalanan"
      subtitle={`${days} hari trip`}
      icon={Calendar}
      action={
        contextVehicle && contextDateYmd ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
            <Bus className="size-3" />
            <span>{contextVehicle.name}</span>
          </span>
        ) : undefined
      }
    >
      {contextVehicle && contextDateYmd ? (
        <div className="rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-[11px] font-medium text-foreground">
          Armada dipilih:{" "}
          <strong className="font-bold">{contextVehicle.name}</strong>{" "}
          <span className="text-muted-foreground capitalize">
            ({formatDateFullId(contextDateYmd)})
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <InfoRow icon={Calendar} label="Tanggal" value={dateLabel} />
        <InfoRow
          icon={Clock}
          label="Jam Berangkat"
          value={timeStr ? `${timeStr} WIB` : "Belum ditentukan"}
        />
      </div>

      <InfoRow
        icon={MapPin}
        label="Tujuan"
        value={booking.destination ?? "Belum ditentukan"}
      />

      {booking.pickup_point ? (
        <InfoRow
          icon={Navigation}
          label="Titik Jemput"
          value={booking.pickup_point}
        />
      ) : null}

      {booking.passenger_count ? (
        <InfoRow
          icon={Users}
          label="Penumpang"
          value={`${booking.passenger_count} orang`}
        />
      ) : null}
    </SectionCard>
  );
}
