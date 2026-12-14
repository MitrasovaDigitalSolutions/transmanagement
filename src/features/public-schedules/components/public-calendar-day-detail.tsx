"use client";

import { CalendarSearch } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { PublicCalendarDayBusyCard } from "@/features/public-schedules/components/public-calendar-day-busy-card";
import { FleetAvailabilityCard } from "@/components/domain/fleet-availability-card";
import {
  PublicCalendarVehicleDetailSheet,
  type PublicCalendarVehicleSelection,
} from "@/features/public-schedules/components/public-calendar-vehicle-detail-sheet";
import { computeRangeAvailability } from "@/features/public-schedules/utils/public-schedule-helpers";
import type { PublicScheduleItem, PublicVehicle } from "@/types/domain.types";
import { formatDateFullId } from "@/utils/date";

interface PublicCalendarDayDetailProps {
  selectedDateYmd: string;
  vehicles: PublicVehicle[];
  dayBusySchedules: PublicScheduleItem[];
  showCrew: boolean;
  companyName: string;
  companyPhone: string | null;
  onCheckRangeFromDate: (ymd: string) => void;
  onOpenGallery: (vehicle: PublicVehicle) => void;
}

function renderAvailableDayItem(
  v: PublicVehicle,
  onSelect: () => void
): React.JSX.Element {
  return (
    <FleetAvailabilityCard
      key={v.id}
      name={v.name}
      code={v.code}
      plateNumber={v.plate_number}
      vehicleType={v.vehicle_type.name}
      seatCapacity={v.seat_capacity}
      thumbnailUrl={v.thumbnail_url}
      action="view"
      actionLabel={`Lihat ketersediaan ${v.name}`}
      onClick={onSelect}
    />
  );
}

export function PublicCalendarDayDetail({
  selectedDateYmd,
  vehicles,
  dayBusySchedules,
  showCrew,
  companyName,
  companyPhone,
  onCheckRangeFromDate,
  onOpenGallery,
}: PublicCalendarDayDetailProps): React.JSX.Element {
  const [selection, setSelection] =
    useState<PublicCalendarVehicleSelection | null>(null);

  const { available, unavailable } = useMemo(
    () =>
      computeRangeAvailability(
        vehicles,
        dayBusySchedules,
        selectedDateYmd,
        selectedDateYmd
      ),
    [vehicles, dayBusySchedules, selectedDateYmd]
  );

  return (
    <>
      <div className="space-y-4 rounded-2xl border border-border bg-card p-3.5 shadow-2xs sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div>
            <h3 className="text-sm font-extrabold text-foreground capitalize">
              {formatDateFullId(selectedDateYmd)}
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {available.length} armada tersedia · {unavailable.length} tidak
              tersedia · ketuk armada untuk detail
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => { onCheckRangeFromDate(selectedDateYmd); }}
            className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold sm:h-8 sm:w-auto"
          >
            <CalendarSearch className="size-3.5" />
            <span>Cek Rentang Tanggal</span>
          </Button>
        </div>

        {available.length > 0 ? (
          <div className="space-y-2">
            <p className="text-[11px] font-extrabold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
              Armada Tersedia ({available.length})
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {available.map((v) =>
                renderAvailableDayItem(v, () => {
                  setSelection({ vehicle: v, busySchedules: [] });
                })
              )}
            </div>
          </div>
        ) : null}

        {unavailable.length > 0 ? (
          <div className="space-y-2">
            <p className="text-[11px] font-extrabold tracking-wide text-muted-foreground uppercase">
              Terbooking / Tidak Tersedia ({unavailable.length})
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {unavailable.map((entry) => (
                <PublicCalendarDayBusyCard
                  key={entry.vehicle.id}
                  entry={entry}
                  showCrew={showCrew}
                  onSelect={() => {
                    setSelection({
                      vehicle: entry.vehicle,
                      busySchedules: entry.busySchedules,
                    });
                  }}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <PublicCalendarVehicleDetailSheet
        selection={selection}
        selectedDateYmd={selectedDateYmd}
        showCrew={showCrew}
        companyName={companyName}
        companyPhone={companyPhone}
        onClose={() => { setSelection(null); }}
        onOpenGallery={onOpenGallery}
      />
    </>
  );
}
