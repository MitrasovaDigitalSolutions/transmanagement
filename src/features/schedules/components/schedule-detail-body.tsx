"use client";

import {
  AlertTriangle,
  Clock,
  MapPin,
  Pencil,
  Phone,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScheduleBookingInfo } from "@/features/schedules/components/schedule-booking-info";
import { isMissingDriverAlert } from "@/features/schedules/utils/schedule-sorting";
import type { Schedule, Vehicle } from "@/types/domain.types";
import { toTime } from "@/utils/date";

interface ScheduleDetailBodyProps {
  schedule: Schedule | null;
  vehicle: Vehicle | null;
  canEdit: boolean;
  onClose: () => void;
  onRequestEdit?: () => void;
}

export function ScheduleDetailBody({
  schedule,
  vehicle,
  canEdit,
  onClose,
  onRequestEdit,
}: ScheduleDetailBodyProps): React.JSX.Element {
  const status = schedule?.status ?? "ready";
  const timeText = toTime(schedule?.departure_time);
  const missingDriver = isMissingDriverAlert(status, schedule);

  const crewRows = [
    { label: "Driver", crew: schedule?.driver ?? null, isDriver: true },
    { label: "Kondektur", crew: schedule?.kondektur ?? null, isDriver: false },
  ];

  return (
    <div className="space-y-2.5 pt-2 text-xs">
      {schedule?.bookingDetail ? (
        <ScheduleBookingInfo booking={schedule.bookingDetail} />
      ) : null}

      {missingDriver ? (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 font-semibold text-amber-800 dark:text-amber-300">
          <AlertTriangle className="size-4 shrink-0" />
          <span>Driver belum ditugaskan untuk perjalanan ini.</span>
        </div>
      ) : null}

      <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
        <Clock className="size-4 shrink-0 text-primary" />
        <p className="font-bold text-foreground">
          <span className="mr-2 font-normal text-muted-foreground">Jam:</span>
          {timeText ? `${timeText} WIB` : "Belum ditentukan"}
        </p>
      </div>

      <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
        <MapPin className="size-4 shrink-0 text-primary" />
        <p className="font-bold text-foreground">
          <span className="mr-2 font-normal text-muted-foreground">Tujuan:</span>
          {schedule?.destination ?? "—"}
        </p>
      </div>

      {crewRows.map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 p-3"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            {row.isDriver ? (
              <User className="size-4 shrink-0 text-blue-500" />
            ) : (
              <Users className="size-4 shrink-0 text-indigo-500" />
            )}
            <p className="truncate font-bold text-foreground">
              <span className="mr-2 font-normal text-muted-foreground">
                {row.label}:
              </span>
              {row.crew?.name ?? "—"}
            </p>
          </div>
          {row.crew?.phone ? (
            <a
              href={`tel:${row.crew.phone}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-semibold text-primary hover:bg-muted"
            >
              <Phone className="size-3" />
              <span>{row.crew.phone}</span>
            </a>
          ) : null}
        </div>
      ))}

      {schedule?.notes ? (
        <div className="rounded-xl border border-border bg-muted/30 p-3">
          <p className="text-[11px] text-muted-foreground">Catatan</p>
          <p className="mt-0.5 whitespace-pre-line text-foreground">
            {schedule.notes}
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
        {vehicle ? (
          <Button
            render={<Link href={`/vehicles/${vehicle.id}`} />}
            variant="outline"
            size="sm"
            className="h-9 rounded-xl text-xs"
          >
            Detail Unit
          </Button>
        ) : null}
        {canEdit && onRequestEdit && schedule?.bookingDetail ? (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onClose();
              onRequestEdit();
            }}
            className="h-9 gap-1.5 rounded-xl text-xs font-semibold"
          >
            <Pencil className="size-3.5" />
            <span>Edit Booking</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
