"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import { saveVehicleTypeAction } from "@/features/vehicle-types/actions/vehicle-types.actions";
import {
  vehicleTypeSchema,
  type VehicleTypeFormValues,
} from "@/features/vehicle-types/schemas/vehicle-type.schemas";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import type { VehicleType } from "@/types/domain.types";

interface VehicleTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicleType: VehicleType | null;
}

export function VehicleTypeDialog({
  open,
  onOpenChange,
  vehicleType,
}: VehicleTypeDialogProps): React.JSX.Element {
  const methods = useForm<VehicleTypeFormValues>({
    resolver: zodResolver(vehicleTypeSchema),
    values: {
      name: vehicleType?.name ?? "",
      description: vehicleType?.description ?? "",
    },
  });

  const applyServerErrors = useServerErrors(methods.setError);

  const mutation = useCrudMutation({
    mutationFn: (values: VehicleTypeFormValues) =>
      saveVehicleTypeAction(vehicleType?.id ?? null, values),
    invalidateKeys: [queryKeys.vehicleTypes.all],
    onSuccess: () => {
      methods.reset();
      onOpenChange(false);
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

  const handleSubmit = methods.handleSubmit((values) => {
    mutation.mutate(values);
  });

  return (
    <BaseDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          methods.reset();
        }
        onOpenChange(isOpen);
      }}
      title={vehicleType ? "Edit Tipe Kendaraan" : "Tambah Tipe Kendaraan"}
      description="Kategori armada seperti Big Bus, Medium Bus, Hiace, atau Elf."
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
          className="space-y-4"
        >
          <FormInput<VehicleTypeFormValues>
            name="name"
            label="Nama Tipe"
            placeholder="Contoh: Big Bus"
            maxLength={50}
            required
          />

          <FormTextarea<VehicleTypeFormValues>
            name="description"
            label="Deskripsi (Opsional)"
            placeholder="Kapasitas dan spesifikasi singkat..."
            maxLength={255}
            rows={3}
          />

          <FormDialogFooter
            onCancel={() => {
              onOpenChange(false);
            }}
            submitLabel={vehicleType ? "Simpan Perubahan" : "Simpan Tipe"}
            isSubmitting={mutation.isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
