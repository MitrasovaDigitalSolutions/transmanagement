"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  createScheduleAction,
  deleteScheduleAction,
  updateScheduleAction,
} from "@/features/schedules/actions/schedules.actions";
import { ScheduleFormFields } from "@/features/schedules/components/schedule-form-fields";
import { ScheduleModalFooter } from "@/features/schedules/components/schedule-modal-footer";
import {
  scheduleSchema,
  type ScheduleFormValues,
} from "@/features/schedules/schemas/schedule.schemas";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useIsSmallScreen } from "@/hooks/use-is-small-screen";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/providers/auth-provider";
import type { Crew, Schedule, Vehicle } from "@/types/domain.types";
import { toDateOnly, toTime, todayJakarta } from "@/utils/date";

interface ScheduleFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: Schedule | null;
  defaultVehicleId: number | null;
  defaultDate: string;
  lockVehicle?: boolean;
  vehicles: Vehicle[];
  drivers: Crew[];
  kondekturs: Crew[];
}

function buildFormValues(
  schedule: Schedule | null,
  defaultVehicleId: number | null,
  defaultDate: string
): ScheduleFormValues {
  const initialDate = schedule
    ? toDateOnly(schedule.schedule_date)
    : defaultDate || todayJakarta();
  let vehicleId = "";
  if (schedule) vehicleId = String(schedule.vehicle_id);
  else if (defaultVehicleId) vehicleId = String(defaultVehicleId);

  const safeStatus: ScheduleFormValues["status"] =
    schedule?.status && schedule.status !== "booked"
      ? schedule.status
      : "in_use";

  return {
    vehicle_id: vehicleId,
    start_date: initialDate,
    end_date: "",
    status: safeStatus,
    assign_standby_crew: Boolean(
      schedule?.status === "ready" &&
        (schedule.driver_id ?? schedule.kondektur_id)
    ),
    departure_time: toTime(schedule?.departure_time),
    destination: schedule?.destination ?? "",
    driver_id: schedule?.driver_id ? String(schedule.driver_id) : "",
    kondektur_id: schedule?.kondektur_id ? String(schedule.kondektur_id) : "",
    notes: schedule?.notes ?? "",
  };
}

function toVehicleOptions(vehicles: Vehicle[]): OptionItem[] {
  return vehicles.map((v) => ({
    value: String(v.id),
    label: `${v.code} · ${v.name}`,
    description: v.plate_number,
  }));
}

function toCrewOptions(crews: Crew[], isDriver: boolean): OptionItem[] {
  return crews.map((c) => {
    let description = c.phone ?? undefined;
    if (isDriver) {
      description = c.sim_type ? `SIM ${c.sim_type}` : undefined;
    }
    return { value: String(c.id), label: c.name, description };
  });
}

export function ScheduleFormModal({
  open,
  onOpenChange,
  schedule,
  defaultVehicleId,
  defaultDate,
  lockVehicle = false,
  vehicles,
  drivers,
  kondekturs,
}: ScheduleFormModalProps): React.JSX.Element {
  const { can } = useAuth();
  const isSmallScreen = useIsSmallScreen();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isEdit = Boolean(schedule);
  const canDelete = isEdit && can("schedules.delete");

  const methods = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    values: buildFormValues(schedule, defaultVehicleId, defaultDate),
  });
  const applyServerErrors = useServerErrors(methods.setError);

  const saveMutation = useCrudMutation<
    ScheduleFormValues,
    Schedule | Schedule[]
  >({
    mutationFn: (values) =>
      schedule
        ? updateScheduleAction(schedule.id, values)
        : createScheduleAction(values),
    invalidateKeys: [queryKeys.schedules.all, queryKeys.dashboard.all],
    onSuccess: () => {
      methods.reset();
      onOpenChange(false);
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

  const deleteMutation = useCrudMutation({
    mutationFn: (id: number) => deleteScheduleAction(id),
    invalidateKeys: [queryKeys.schedules.all, queryKeys.dashboard.all],
    onSuccess: () => {
      setConfirmDelete(false);
      onOpenChange(false);
    },
    onError: () => {
      setConfirmDelete(false);
    },
  });

  const vehicleOptions = useMemo(() => toVehicleOptions(vehicles), [vehicles]);
  const driverOptions = useMemo(() => toCrewOptions(drivers, true), [drivers]);
  const kondekturOptions = useMemo(
    () => toCrewOptions(kondekturs, false),
    [kondekturs]
  );

  const handleSubmit = methods.handleSubmit((values) => {
    saveMutation.mutate(values);
  });

  const title = isEdit ? "Edit Jadwal Armada" : "Atur Jadwal Armada";
  const description = isEdit
    ? "Perbarui status, rute, atau awak bertugas pada tanggal ini."
    : "Pilih tanggal mulai; isi tanggal selesai hanya jika jadwal berlangsung lebih dari 1 hari.";

  const formContent = (
    <FormProvider {...methods}>
      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        className="space-y-4"
      >
        <ScheduleFormFields
          isEdit={isEdit}
          lockVehicle={lockVehicle}
          vehicleOptions={vehicleOptions}
          driverOptions={driverOptions}
          kondekturOptions={kondekturOptions}
        />
        <ScheduleModalFooter
          isEdit={isEdit}
          canDelete={canDelete}
          isSaving={saveMutation.isPending}
          isDeleting={deleteMutation.isPending}
          onDelete={() => {
            setConfirmDelete(true);
          }}
          onCancel={() => {
            onOpenChange(false);
          }}
        />
      </form>
    </FormProvider>
  );

  return (
    <>
      {isSmallScreen ? (
        <Sheet open={open} onOpenChange={onOpenChange}>
          <SheetContent side="bottom" className="max-h-[92vh] overflow-y-auto rounded-t-3xl p-5">
            <SheetHeader className="p-0 pb-3 text-left">
              <SheetTitle className="text-base font-bold">{title}</SheetTitle>
              <SheetDescription className="text-xs">{description}</SheetDescription>
            </SheetHeader>
            {formContent}
          </SheetContent>
        </Sheet>
      ) : (
        <BaseDialog open={open} onOpenChange={onOpenChange} title={title} description={description} size="lg">
          {formContent}
        </BaseDialog>
      )}
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Hapus Jadwal?"
        description="Jadwal pada tanggal ini akan dihapus. Status kendaraan akan kembali menjadi Siap (belum dicatat)."
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (schedule) deleteMutation.mutate(schedule.id);
        }}
      />
    </>
  );
}
