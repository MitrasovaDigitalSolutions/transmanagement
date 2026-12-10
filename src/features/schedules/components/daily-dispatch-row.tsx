"use client";

import { Bus, ChevronRight } from "lucide-react";
import { StatusChip } from "@/components/domain/status-chip";
import { SmartImage } from "@/components/shared/smart-image";
import { SCHEDULE_STATUS_META } from "@/features/schedules/utils/schedule-helpers";
import { isMissingDriverAlert } from "@/features/schedules/utils/schedule-sorting";
import { cn } from "@/lib/utils";
import type { DailyScheduleItem } from "@/types/domain.types";
import { toTime } from "@/utils/date";
import { toStorageProxyUrl } from "@/utils/media";

interface DailyDispatchRowProps {
  item: DailyScheduleItem;
  onSelect: (item: DailyScheduleItem) => void;
}

export function DailyDispatchRow({
  item,
  onSelect,
}: DailyDispatchRowProps): React.JSX.Element {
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
    <tr
      onClick={() => {
        onSelect(item);
      }}
      className={cn(
        "group cursor-pointer border-b border-border/70 transition-colors last:border-b-0 hover:bg-muted/40",
        meta.cardAccentClass
      )}
    >
      <td className="px-3.5 py-2.5 whitespace-nowrap">
        {timeStr ? (
          <div className="flex items-baseline gap-1">
            <span className="font-mono text-sm font-extrabold text-foreground tabular-nums">
              {timeStr}
            </span>
            <span className="text-[10px] font-semibold text-muted-foreground">
              WIB
            </span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">
            {status === "booked" || status === "in_use" ? "Jam belum diisi" : "—"}
          </span>
        )}
      </td>

      <td className="max-w-[240px] px-3.5 py-2.5">
        <p className="truncate text-xs font-bold text-foreground">
          {schedule?.destination ?? meta.label}
        </p>
        {customerName ? (
          <p className="truncate text-[11px] font-medium text-muted-foreground">
            {customerName}
          </p>
        ) : null}
      </td>

      <td className="px-3.5 py-2.5">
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
          <div className="min-w-0">
            <p className="text-xs font-bold text-foreground">
              {vehicle.name}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {vehicle.seat_capacity} kursi
              {vehicle.vehicle_type?.name ? ` · ${vehicle.vehicle_type.name}` : ""}
            </p>
          </div>
        </div>
      </td>

      <td className="px-3.5 py-2.5">
        {missingDriver ? (
          <StatusChip status="warning" label="Driver belum dipilih" />
        ) : null}
        {schedule?.driver ? (
          <p className="text-[11px] text-foreground">
            <span className="text-muted-foreground">Driver:</span>{" "}
            <strong>{schedule.driver.name}</strong>
          </p>
        ) : null}
        {schedule?.kondektur ? (
          <p className="text-[11px] text-foreground">
            <span className="text-muted-foreground">Kondektur:</span>{" "}
            <strong>{schedule.kondektur.name}</strong>
          </p>
        ) : null}
        {!missingDriver && !schedule?.driver && !schedule?.kondektur ? (
          <span className="text-xs text-muted-foreground">—</span>
        ) : null}
      </td>

      <td className="px-3.5 py-2.5 whitespace-nowrap">
        <div className="flex items-center gap-1.5">
          <StatusChip status={status} />
          {hasPricing && paymentStatus ? <StatusChip status={paymentStatus} /> : null}
        </div>
      </td>

      <td className="w-8 px-2 py-2.5 text-right">
        <ChevronRight className="inline-block size-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
      </td>
    </tr>
  );
}
