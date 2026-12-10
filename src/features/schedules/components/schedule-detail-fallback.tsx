"use client";

import { AlertTriangle, Clock, MapPin, Phone, User, Users } from "lucide-react";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import { isMissingDriverAlert } from "@/features/schedules/utils/schedule-sorting";
import type { Schedule, Vehicle } from "@/types/domain.types";
import { toTime } from "@/utils/date";

interface ScheduleDetailFallbackProps {
  schedule: Schedule | null;
  vehicle: Vehicle | null;
}

export function ScheduleDetailFallback({
  schedule,
  vehicle,
}: ScheduleDetailFallbackProps): React.JSX.Element {
  const status = schedule?.status ?? "ready";
  const timeText = toTime(schedule?.departure_time);
  const missingDriver = isMissingDriverAlert(status, schedule);

  return (
    <div className="space-y-3">
      {missingDriver ? (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
          <AlertTriangle className="size-4 shrink-0" />
          <span>Driver belum ditugaskan untuk perjalanan ini.</span>
        </div>
      ) : null}

      <SectionCard title="Informasi Jadwal" icon={Clock}>
        {vehicle ? (
          <p className="text-xs font-semibold text-foreground">
            {vehicle.name} ({vehicle.seat_capacity} kursi)
          </p>
        ) : null}
        <InfoRow
          icon={Clock}
          label="Jam Berangkat"
          value={timeText ? `${timeText} WIB` : "Belum ditentukan"}
        />
        <InfoRow
          icon={MapPin}
          label="Tujuan"
          value={schedule?.destination ?? "Belum ada agenda perjalanan"}
        />
        <div className="flex items-center justify-between gap-2">
          <InfoRow
            icon={User}
            label="Driver"
            value={schedule?.driver?.name ?? "—"}
          />
          {schedule?.driver?.phone ? (
            <a
              href={`tel:${schedule.driver.phone}`}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-[11px] font-semibold text-primary hover:bg-muted"
            >
              <Phone className="size-3" />
              <span>{schedule.driver.phone}</span>
            </a>
          ) : null}
        </div>
        <InfoRow
          icon={Users}
          label="Kondektur"
          value={schedule?.kondektur?.name ?? "—"}
        />
      </SectionCard>

      {schedule?.notes ? (
        <SectionCard title="Catatan">
          <p className="whitespace-pre-line text-xs text-foreground">
            {schedule.notes}
          </p>
        </SectionCard>
      ) : null}
    </div>
  );
}
