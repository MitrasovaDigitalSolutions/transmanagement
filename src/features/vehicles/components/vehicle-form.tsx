"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormInputStepper } from "@/components/forms/form-input-stepper";
import { FormSwitch } from "@/components/forms/form-switch";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Card } from "@/components/ui/card";
import { saveVehicleAction } from "@/features/vehicles/actions/vehicles.actions";
import { VehicleFormActions } from "@/features/vehicles/components/vehicle-form-actions";
import {
  vehicleSchema,
  type VehicleFormInputValues,
  type VehicleFormValues,
} from "@/features/vehicles/schemas/vehicle.schemas";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import type { Vehicle, VehicleType } from "@/types/domain.types";

interface VehicleFormProps {
  vehicle?: Vehicle;
  vehicleTypes: VehicleType[];
  onSaved?: (vehicle: Vehicle) => void;
  onCancel?: () => void;
}

export function VehicleForm({
  vehicle,
  vehicleTypes,
  onSaved,
  onCancel,
}: VehicleFormProps): React.JSX.Element {
  const router = useRouter();
  const isEdit = Boolean(vehicle);

  const methods = useForm<VehicleFormInputValues, unknown, VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      vehicle_type_id: vehicle ? String(vehicle.vehicle_type_id) : "",
      code: vehicle?.code ?? "",
      name: vehicle?.name ?? "",
      plate_number: vehicle?.plate_number ?? "",
      seat_capacity: vehicle?.seat_capacity ?? 40,
      year: vehicle?.year ?? "",
      is_active: vehicle ? vehicle.status === "active" : true,
      notes: vehicle?.notes ?? "",
    },
  });

  const applyServerErrors = useServerErrors(methods.setError);

  const mutation = useCrudMutation({
    mutationFn: (values: VehicleFormValues) =>
      saveVehicleAction(vehicle?.id ?? null, values),
    invalidateKeys: [queryKeys.vehicles.all],
    onSuccess: (saved) => {
      onSaved?.(saved);
      if (!isEdit) {
        router.push(`/vehicles/${saved.id}`);
      }
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

  const typeOptions = vehicleTypes.map((t) => ({
    value: String(t.id),
    label: t.name,
  }));

  const handleSubmit = methods.handleSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <Card className="rounded-2xl border border-border bg-card p-5 shadow-2xs sm:p-6">
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInputOption<VehicleFormInputValues>
              name="vehicle_type_id"
              label="Tipe Kendaraan"
              placeholder="Pilih tipe kendaraan..."
              options={typeOptions}
              required
            />
            <FormInput<VehicleFormInputValues>
              name="code"
              label="Kode Unit"
              placeholder="Contoh: B-01"
              maxLength={30}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput<VehicleFormInputValues>
              name="name"
              label="Nama / Tipe Karoseri"
              placeholder="Contoh: Mercedes OH 1626 Jetbus 5"
              maxLength={100}
              required
            />
            <FormInput<VehicleFormInputValues>
              name="plate_number"
              label="Nomor Polisi"
              placeholder="Contoh: B 1234 XYZ"
              maxLength={20}
              className="uppercase"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInputStepper<VehicleFormInputValues>
              name="seat_capacity"
              label="Kapasitas Kursi"
              min={1}
              max={200}
              required
            />
            <FormInputNumber<VehicleFormInputValues>
              name="year"
              label="Tahun Pembuatan (Opsional)"
              placeholder="Contoh: 2023"
              min={1900}
              max={new Date().getFullYear() + 1}
              fallbackValue={null}
            />
          </div>

          <FormTextarea<VehicleFormInputValues>
            name="notes"
            label="Catatan Unit (Opsional)"
            placeholder="Fasilitas kabin, WiFi, toilet, atau catatan khusus..."
            rows={3}
          />

          <FormSwitch<VehicleFormInputValues>
            name="is_active"
            label="Unit Aktif Beroperasi"
            description="Nonaktifkan jika unit sudah dijual atau pensiun permanen."
          />

          <VehicleFormActions
            isEdit={isEdit}
            isPending={mutation.isPending}
            onCancel={onCancel}
          />
        </form>
      </FormProvider>
    </Card>
  );
}
