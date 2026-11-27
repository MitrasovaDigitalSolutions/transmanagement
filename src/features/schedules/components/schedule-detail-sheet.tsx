"use client";

import { Clock, MapPin, Pencil, User, Users } from "lucide-react";
import Link from "next/link";
import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Schedule, Vehicle } from "@/types/domain.types";
import { formatDateFullId, toDateOnly, toTime } from "@/utils/date";

interface ScheduleDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: Schedule | null;
  vehicle: Vehicle | null;
  dateYmd: string;
  canEdit: boolean;
  onRequestEdit?: () => void;
}

export function ScheduleDetailSheet({
  open,
  onOpenChange,
  schedule,
  vehicle,
  dateYmd,
  canEdit,
  onRequestEdit,
}: ScheduleDetailSheetProps): React.JSX.Element {
  const effectiveVehicle = schedule?.vehicle ?? vehicle;
  const effectiveDate = schedule ? toDateOnly(schedule.schedule_date) : dateYmd;
  const status = schedule?.status ?? "ready";
  const timeText = toTime(schedule?.departure_time);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[85vh] max-w-lg overflow-y-auto rounded-t-3xl p-5 sm:mb-6 sm:rounded-2xl sm:border"
      >
        <SheetHeader className="border-b border-border p-0 pb-3.5 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <ScheduleStatusBadge status={status} />
            {effectiveVehicle ? (
              <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] font-bold text-foreground">
                {effectiveVehicle.code} · {effectiveVehicle.plate_number}
              </span>
            ) : null}
          </div>
          <SheetTitle className="pt-1 text-base font-extrabold">
            {effectiveVehicle?.name ?? "Detail Jadwal"}
          </SheetTitle>
          <SheetDescription className="text-xs">
            {formatDateFullId(effectiveDate)}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-2.5 py-2 text-xs">
          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
            <Clock className="size-4 shrink-0 text-primary" />
            <p className="font-bold text-foreground">
              <span className="mr-2 font-normal text-muted-foreground">Jam:</span>
              {timeText || "Belum ditentukan"}
            </p>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
            <MapPin className="size-4 shrink-0 text-primary" />
            <p className="font-bold text-foreground">
              <span className="mr-2 font-normal text-muted-foreground">
                Tujuan:
              </span>
              {schedule?.destination ?? "—"}
            </p>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
            <User className="size-4 shrink-0 text-blue-500" />
            <p className="truncate font-bold text-foreground">
              <span className="mr-2 font-normal text-muted-foreground">
                Driver:
              </span>
              {schedule?.driver?.name ?? "—"}
            </p>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 p-3">
            <Users className="size-4 shrink-0 text-indigo-500" />
            <p className="truncate font-bold text-foreground">
              <span className="mr-2 font-normal text-muted-foreground">
                Kondektur:
              </span>
              {schedule?.kondektur?.name ?? "—"}
            </p>
          </div>

          {schedule?.notes ? (
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">Catatan</p>
              <p className="mt-0.5 whitespace-pre-line text-foreground">
                {schedule.notes}
              </p>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
          {effectiveVehicle ? (
            <Button
              render={<Link href={`/vehicles/${effectiveVehicle.id}`} />}
              variant="outline"
              size="sm"
              className="h-9 rounded-xl text-xs"
            >
              Detail Unit
            </Button>
          ) : null}
          {canEdit && onRequestEdit ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onRequestEdit();
              }}
              className="h-9 gap-1.5 rounded-xl text-xs font-semibold"
            >
              <Pencil className="size-3.5" />
              <span>Edit Jadwal</span>
            </Button>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
