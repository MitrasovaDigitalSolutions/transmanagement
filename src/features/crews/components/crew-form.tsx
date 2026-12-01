"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { FormSwitch } from "@/components/forms/form-switch";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { saveCrewAction } from "@/features/crews/actions/crews.actions";
import { CrewSimFields } from "@/features/crews/components/crew-sim-fields";
import { CrewTypeSelector } from "@/features/crews/components/crew-type-selector";
import {
  crewSchema,
  type CrewFormValues,
} from "@/features/crews/schemas/crew.schemas";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import type { Crew } from "@/types/domain.types";
import { toDateOnly } from "@/utils/date";

interface CrewFormProps {
  crew?: Crew;
  onSaved?: (crew: Crew) => void;
  onCancel?: () => void;
}

export function CrewForm({
  crew,
  onSaved,
  onCancel,
}: CrewFormProps): React.JSX.Element {
  const router = useRouter();
  const isEdit = Boolean(crew);

  const methods = useForm<CrewFormValues>({
    resolver: zodResolver(crewSchema),
    defaultValues: {
      name: crew?.name ?? "",
      type: crew?.type ?? "driver",
      nik: crew?.nik ?? "",
      phone: crew?.phone ?? "",
      sim_number: crew?.sim_number ?? "",
      sim_type: crew?.sim_type ?? "",
      sim_expires_at: toDateOnly(crew?.sim_expires_at),
      address: crew?.address ?? "",
      is_active: crew ? crew.status === "active" : true,
    },
  });

  const selectedType = useWatch({ control: methods.control, name: "type" });
  const applyServerErrors = useServerErrors(methods.setError);

  const mutation = useCrudMutation({
    mutationFn: (values: CrewFormValues) =>
      saveCrewAction(crew?.id ?? null, values),
    invalidateKeys: [queryKeys.crews.all],
    onSuccess: (saved) => {
      onSaved?.(saved);
      if (!isEdit) {
        router.push(`/crews/${saved.id}`);
      }
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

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
          <CrewTypeSelector
            value={selectedType}
            onChange={(val) => {
              methods.setValue("type", val, { shouldValidate: true });
            }}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput<CrewFormValues>
              name="name"
              label="Nama Lengkap"
              placeholder="Contoh: Budi Santoso"
              maxLength={100}
              required
            />
            <FormInput<CrewFormValues>
              name="phone"
              label="Nomor Telepon / WA (Opsional)"
              placeholder="081234567890"
              maxLength={30}
            />
          </div>

          <FormInput<CrewFormValues>
            name="nik"
            label="NIK (Opsional, 16 digit)"
            placeholder="3201234567890001"
            maxLength={16}
          />

          {selectedType === "driver" ? <CrewSimFields /> : null}

          <FormTextarea<CrewFormValues>
            name="address"
            label="Alamat Lengkap (Opsional)"
            placeholder="Alamat domisili crew..."
            rows={2}
          />

          <FormSwitch<CrewFormValues>
            name="is_active"
            label="Crew Aktif"
            description="Hanya crew aktif yang muncul sebagai pilihan utama penjadwalan."
          />

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (onCancel) {
                  onCancel();
                } else {
                  router.push("/crews");
                }
              }}
              className="h-9 rounded-xl px-4 text-xs font-semibold"
            >
              {onCancel ? "Batal" : "Kembali"}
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
                  <span>{isEdit ? "Simpan Perubahan" : "Simpan Crew"}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </FormProvider>
    </Card>
  );
}
