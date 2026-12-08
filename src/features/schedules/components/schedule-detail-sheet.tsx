"use client";

import { ScheduleStatusBadge } from "@/components/domain/schedule-status-badge";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScheduleDetailBody } from "@/features/schedules/components/schedule-detail-body";
import { useIsSmallScreen } from "@/hooks/use-is-small-screen";
import type { Schedule, Vehicle } from "@/types/domain.types";
import { formatDateFullId, toDateOnly } from "@/utils/date";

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
  const isSmallScreen = useIsSmallScreen();
  const effectiveVehicle = schedule?.vehicle ?? vehicle;
  const effectiveDate = schedule ? toDateOnly(schedule.schedule_date) : dateYmd;
  const status = schedule?.status ?? "ready";

  const headerBadges = (
    <div className="mb-1 flex flex-wrap items-center gap-1.5">
      <ScheduleStatusBadge status={status} />
      {effectiveVehicle ? (
        <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] font-bold text-foreground">
          {effectiveVehicle.code} · {effectiveVehicle.plate_number}
        </span>
      ) : null}
      {effectiveVehicle ? (
        <span className="text-[11px] font-medium text-muted-foreground">
          {effectiveVehicle.vehicle_type?.name ?? "Unit"} ·{" "}
          {effectiveVehicle.seat_capacity} kursi
        </span>
      ) : null}
    </div>
  );

  const body = (
    <ScheduleDetailBody
      schedule={schedule}
      vehicle={effectiveVehicle}
      canEdit={canEdit}
      onClose={() => {
        onOpenChange(false);
      }}
      onRequestEdit={onRequestEdit}
    />
  );

  if (isSmallScreen) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="flex max-h-[88vh] flex-col rounded-t-3xl p-5"
        >
          <SheetHeader className="shrink-0 border-b border-border p-0 pb-3 text-left">
            {headerBadges}
            <SheetTitle className="text-base font-extrabold">
              {effectiveVehicle?.name ?? "Detail Jadwal"}
            </SheetTitle>
            <SheetDescription className="text-xs capitalize">
              {formatDateFullId(effectiveDate)}
            </SheetDescription>
          </SheetHeader>
          <Scrollable className="min-h-0 flex-1 pr-1">{body}</Scrollable>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title={
        <div className="flex flex-col items-start gap-0.5">
          {headerBadges}
          <span>{effectiveVehicle?.name ?? "Detail Jadwal"}</span>
        </div>
      }
      description={
        <span className="capitalize">{formatDateFullId(effectiveDate)}</span>
      }
    >
      {body}
    </BaseDialog>
  );
}
