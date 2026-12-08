"use client";

import { Clock, MapPin, User, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { UnavailableVehicleEntry } from "@/features/public-schedules/utils/public-schedule-helpers";
import { toTime } from "@/utils/date";

interface PublicCalendarDayBusyCardProps {
  entry: UnavailableVehicleEntry;
  showCrew: boolean;
}

export function PublicCalendarDayBusyCard({
  entry,
  showCrew,
}: PublicCalendarDayBusyCardProps): React.JSX.Element {
  const { vehicle, busySchedules, hasBooked } = entry;
  const first = busySchedules.at(0);
  const timeStr = toTime(first?.departure_time);
  const destination = first?.destination ?? null;
  const isBookedStatus =
    first?.status === "booked" || first?.status === "in_use";
  const driver = showCrew && isBookedStatus ? first.driver : null;
  const kondektur = showCrew && isBookedStatus ? first.kondektur : null;

  return (
    <div className="space-y-1 rounded-xl border border-border border-l-4 border-l-rose-500 bg-muted/25 p-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-xs font-extrabold text-foreground">
          {vehicle.name} ({vehicle.code})
        </p>
        <Badge
          variant={hasBooked ? "danger" : "warning"}
          className="shrink-0 text-[10px]"
        >
          {hasBooked ? "Terbooking" : "Tidak Tersedia"}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
        {timeStr ? (
          <span className="inline-flex items-center gap-1 font-mono font-semibold text-foreground">
            <Clock className="size-3 text-primary" />
            {timeStr} WIB
          </span>
        ) : null}
        {destination ? (
          <span className="inline-flex items-center gap-1 text-foreground">
            <MapPin className="size-3 text-primary" />
            {destination}
          </span>
        ) : null}
        {driver ? (
          <span className="inline-flex items-center gap-1">
            <User className="size-3" />
            {driver.name}
          </span>
        ) : null}
        {kondektur ? (
          <span className="inline-flex items-center gap-1">
            <Users className="size-3" />
            {kondektur.name}
          </span>
        ) : null}
      </div>
    </div>
  );
}
