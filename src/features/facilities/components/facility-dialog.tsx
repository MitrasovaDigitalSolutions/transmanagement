"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { FormSwitch } from "@/components/forms/form-switch";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { saveFacilityAction } from "@/features/facilities/actions/facilities.actions";
import {
  facilitySchema,
  type FacilityFormValues,
} from "@/features/facilities/schemas/facility.schemas";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import type { Facility } from "@/types/domain.types";

interface FacilityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  facility: Facility | null;
}

export function FacilityDialog({
  open,
  onOpenChange,
  facility,
}: FacilityDialogProps): React.JSX.Element {
  const router = useRouter();
  const isEdit = Boolean(facility);

  const methods = useForm<FacilityFormValues>({
    resolver: zodResolver(facilitySchema),
    values: {
      name: facility?.name ?? "",
      description: facility?.description ?? "",
      is_active: facility ? facility.is_active : true,
    },
  });
  const applyServerErrors = useServerErrors(methods.setError);

  const mutation = useCrudMutation<FacilityFormValues, Facility>({
    mutationFn: (values) => saveFacilityAction(facility?.id ?? null, values),
    invalidateKeys: [queryKeys.facilities.all, queryKeys.schedules.lookups],
    onSuccess: () => {
      methods.reset();
      onOpenChange(false);
      router.refresh();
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
      onOpenChange={onOpenChange}
      size="sm"
      title={isEdit ? "Edit Fasilitas" : "Tambah Fasilitas"}
      description="Fasilitas aktif dapat dipilih saat membuat atau mengubah booking armada."
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-4 pt-1"
        >
          <FormInput<FacilityFormValues>
            name="name"
            label="Nama Fasilitas"
            placeholder="Contoh: Bantal, Selimut, Leg-Rest, Dispenser"
            maxLength={50}
            required
          />

          <FormTextarea<FacilityFormValues>
            name="description"
            label="Deskripsi (Opsional)"
            placeholder="Keterangan singkat fasilitas..."
            maxLength={255}
            rows={2}
          />

          <FormSwitch<FacilityFormValues>
            name="is_active"
            label="Fasilitas Aktif"
            description="Hanya fasilitas aktif yang muncul sebagai pilihan di form booking."
          />

          <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => {
                onOpenChange(false);
              }}
              className="h-9 rounded-xl px-4 text-xs font-semibold"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="h-9 gap-1.5 rounded-xl px-5 text-xs font-semibold"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Save className="size-3.5" />
                  <span>{isEdit ? "Simpan Perubahan" : "Simpan"}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
