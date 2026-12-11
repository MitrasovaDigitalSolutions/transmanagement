"use client";

import { ChevronRight, Clock, MapPin, User, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/shared/smart-image";
import type { UnavailableVehicleEntry } from "@/features/public-schedules/utils/public-schedule-helpers";
import { toTime } from "@/utils/date";
import { toStorageProxyUrl } from "@/utils/media";

interface PublicCalendarDayBusyCardProps {
  entry: UnavailableVehicleEntry;
  showCrew: boolean;
  onSelect?: () => void;
}

export function PublicCalendarDayBusyCard({
  entry,
  showCrew,
  onSelect,
}: PublicCalendarDayBusyCardProps): React.JSX.Element {
  const { vehicle, busySchedules, hasBooked } = entry;
  const thumbnail = toStorageProxyUrl(vehicle.thumbnail_url);
  const first = busySchedules.at(0);
  const timeStr = toTime(first?.departure_time);
  const destination = first?.destination ?? null;
  const isBookedStatus =
    first?.status === "booked" || first?.status === "in_use";
  const driver = showCrew && isBookedStatus ? first.driver : null;
  const kondektur = showCrew && isBookedStatus ? first.kondektur : null;

  return (
    <button
      type="button"
      onClick={onSelect}
      className="w-full cursor-pointer space-y-1 rounded-xl border border-border border-l-4 border-l-rose-500 bg-muted/25 p-2.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/45"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {thumbnail ? (
            <SmartImage src={thumbnail} alt="" width={32} height={32} className="size-8 shrink-0 rounded-lg object-cover" />
          ) : null}
          <p className="truncate text-xs font-extrabold text-foreground">{vehicle.name}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Badge
            variant={hasBooked ? "danger" : "warning"}
            className="text-[10px]"
          >
            {hasBooked ? "Terbooking" : "Tidak Tersedia"}
          </Badge>
          {onSelect ? (
            <ChevronRight className="size-3.5 text-muted-foreground" />
          ) : null}
        </div>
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
    </button>
  );
}
