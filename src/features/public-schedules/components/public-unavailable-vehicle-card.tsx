"use client";

import { Bus, CalendarRange, Clock, MapPin, User, Users } from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import { SmartImage } from "@/components/shared/smart-image";
import { Button } from "@/components/ui/button";
import type { UnavailableVehicleEntry } from "@/features/public-schedules/utils/public-schedule-helpers";
import { cn } from "@/lib/utils";
import { formatDateId, toTime } from "@/utils/date";
import { toStorageProxyUrl } from "@/utils/media";

interface PublicUnavailableVehicleCardProps {
  entry: UnavailableVehicleEntry;
  showCrew: boolean;
  onInspectCalendar: (vehicleId: number) => void;
}

export function PublicUnavailableVehicleCard({
  entry,
  showCrew,
  onInspectCalendar,
}: PublicUnavailableVehicleCardProps): React.JSX.Element {
  const { vehicle, busySchedules, busyDates, hasBooked, totalDays } = entry;
  const thumb = toStorageProxyUrl(vehicle.thumbnail_url);
  const visibleSchedules = busySchedules.slice(0, 3);
  const extraCount = busySchedules.length - visibleSchedules.length;

  return (
    <article
      className={cn(
        "flex flex-col justify-between gap-2.5 overflow-hidden rounded-2xl border border-border border-l-4 bg-card p-3.5 shadow-2xs transition-colors hover:border-primary/30",
        hasBooked ? "border-l-blue-500" : "border-l-amber-500"
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
          {thumb ? (
            <SmartImage
              src={thumb}
              alt={vehicle.name}
              fill
              sizes="48px"
              className="object-cover opacity-85"
              fallback={<Bus className="size-5 text-muted-foreground" />}
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <Bus className="size-5" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <StatusChip
              status={hasBooked ? "booked" : "off"}
              label={hasBooked ? "Terbooking" : "Tidak Tersedia"}
            />
            <span className="shrink-0 text-[11px] font-semibold text-muted-foreground tabular-nums">
              {vehicle.seat_capacity} kursi
            </span>
          </div>

          <h3 className="truncate text-sm font-extrabold text-foreground">
            {vehicle.name}
          </h3>
          <p className="truncate text-[11px] text-muted-foreground">
            {vehicle.vehicle_type.name}
          </p>
        </div>
      </div>

      <div className="space-y-1.5 rounded-xl bg-muted/40 px-3 py-2 text-[11px]">
        <p className="font-bold text-foreground">
          Terisi {busyDates.length} dari {totalDays} hari:
        </p>
        {visibleSchedules.map((sched) => {
          const timeStr = toTime(sched.departure_time);
          const showItemCrew =
            showCrew &&
            (sched.status === "booked" || sched.status === "in_use") &&
            Boolean(sched.driver ?? sched.kondektur);
          return (
            <div
              key={sched.id}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-muted-foreground"
            >
              <span className="font-semibold text-foreground">
                {formatDateId(sched.schedule_date, "d MMM")}
              </span>
              {timeStr ? (
                <span className="inline-flex items-center gap-1 font-mono">
                  <Clock className="size-3 text-primary" />
                  {timeStr} WIB
                </span>
              ) : null}
              {sched.destination ? (
                <span className="inline-flex items-center gap-1 truncate text-foreground">
                  <MapPin className="size-3 text-primary" />
                  {sched.destination}
                </span>
              ) : null}
              {showItemCrew && sched.driver ? (
                <span className="inline-flex items-center gap-1">
                  <User className="size-3" />
                  {sched.driver.name}
                </span>
              ) : null}
              {showItemCrew && sched.kondektur ? (
                <span className="inline-flex items-center gap-1">
                  <Users className="size-3" />
                  {sched.kondektur.name}
                </span>
              ) : null}
            </div>
          );
        })}
        {extraCount > 0 ? (
          <p className="font-semibold text-primary">
            +{extraCount} jadwal lainnya
          </p>
        ) : null}
      </div>

      <div className="border-t border-border/60 pt-2 sm:flex sm:justify-end sm:border-t-0 sm:pt-0">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => { onInspectCalendar(vehicle.id); }}
          className="h-9 w-full gap-1.5 rounded-xl px-3 text-xs font-semibold text-primary sm:h-8 sm:w-auto sm:border-transparent sm:bg-transparent sm:px-2 sm:text-[11px]"
        >
          <CalendarRange className="size-3.5" />
          <span>Cek Tanggal Lain</span>
        </Button>
      </div>
    </article>
  );
}
