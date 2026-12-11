"use client";

import { Bus, Clock, MapPin, User, Users } from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import { SmartImage } from "@/components/shared/smart-image";
import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
import { isMissingDriverAlert } from "@/features/schedules/utils/schedule-sorting";
import { cn } from "@/lib/utils";
import type { DailyScheduleItem } from "@/types/domain.types";
import { toTime } from "@/utils/date";
import { toStorageProxyUrl } from "@/utils/media";

interface DailyVehicleCardProps {
  item: DailyScheduleItem;
  onClick: () => void;
}

export function DailyVehicleCard({
  item,
  onClick,
}: DailyVehicleCardProps): React.JSX.Element {
  const { vehicle, schedule, status } = item;
  const meta = SCHEDULE_STATUS_META[status];
  const thumb = toStorageProxyUrl(vehicle.thumbnail_url);
  const timeStr = toTime(schedule?.departure_time);
  const missingDriver = isMissingDriverAlert(status, schedule);
  const customerName = schedule?.bookingDetail?.customer_name;
  const paymentStatus = schedule?.bookingDetail?.payment_status;
  const hasPricing = Boolean(
    schedule?.bookingDetail &&
      (schedule.bookingDetail.total_price > 0 || schedule.bookingDetail.dp_amount > 0)
  );

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex w-full flex-col gap-2 rounded-xl border border-border bg-card p-2.5 text-left shadow-2xs transition-colors hover:border-primary/40 active:bg-muted/50",
        meta.cardAccentClass
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-foreground">
          <Clock className="size-3.5 text-primary" />
          {timeStr ? (
            <span className="font-mono tabular-nums">{timeStr} WIB</span>
          ) : (
            <span className="font-medium text-muted-foreground">Jam belum diisi</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {hasPricing && paymentStatus ? <StatusChip status={paymentStatus} /> : null}
          <StatusChip status={status} />
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {thumb ? (
          <SmartImage
            src={thumb}
            alt={vehicle.name}
            width={36}
            height={36}
            className="size-9 shrink-0 rounded-lg border border-border object-cover"
          />
        ) : (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
            <Bus className="size-4" />
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="truncate text-xs font-extrabold text-foreground">
            {vehicle.name}
          </p>
          <p className="flex items-center gap-1 truncate text-[11px] font-medium text-muted-foreground">
            <MapPin className="size-3 shrink-0 text-primary" />
            <span className="truncate text-foreground">
              {schedule?.destination ?? meta.label}
            </span>
            {customerName ? (
              <span className="truncate text-muted-foreground">
                · {customerName}
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
        {missingDriver ? (
          <StatusChip status="warning" label="Driver belum dipilih" />
        ) : null}
        {schedule?.driver ? (
          <span className="inline-flex items-center gap-1">
            <User className="size-3 text-primary" />
            <strong className="text-foreground">{schedule.driver.name}</strong>
          </span>
        ) : null}
        {schedule?.kondektur ? (
          <span className="inline-flex items-center gap-1">
            <Users className="size-3 text-primary" />
            <strong className="text-foreground">{schedule.kondektur.name}</strong>
          </span>
        ) : null}
        {!missingDriver && !schedule?.driver && !schedule?.kondektur ? (
          <span>Kru belum diatur</span>
        ) : null}
      </div>
    </button>
  );
}
