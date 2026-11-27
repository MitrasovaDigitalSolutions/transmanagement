"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { BaseDialog } from "@/components/ui/base-dialog";
import { updateMediaMetadataAction } from "@/features/media/actions/media.actions";
import {
  mediaMetadataSchema,
  type MediaMetadataFormValues,
} from "@/features/media/schemas/media.schemas";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { useServerErrors } from "@/hooks/use-server-errors";
import { queryKeys } from "@/lib/query-keys";
import type { Attachment } from "@/types/domain.types";
import { toDateOnly } from "@/utils/date";

interface MediaEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: Attachment | null;
}

export function MediaEditDialog({
  open,
  onOpenChange,
  item,
}: MediaEditDialogProps): React.JSX.Element {
  const methods = useForm<MediaMetadataFormValues>({
    resolver: zodResolver(mediaMetadataSchema),
    values: {
      label: item?.label ?? "",
      expires_at: toDateOnly(item?.expires_at),
    },
  });

  const applyServerErrors = useServerErrors(methods.setError);

  const mutation = useCrudMutation({
    mutationFn: (values: MediaMetadataFormValues) =>
      updateMediaMetadataAction(item?.id ?? 0, values),
    invalidateKeys: [queryKeys.media.all, queryKeys.dashboard.all],
    onSuccess: () => {
      methods.reset();
      onOpenChange(false);
    },
    onError: (result) => {
      applyServerErrors(result.fieldErrors);
    },
  });

  const handleSubmit = methods.handleSubmit((values) => {
    if (!item) {
      return;
    }
    mutation.mutate(values);
  });

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit Metadata Media"
      description={item?.original_name}
      size="sm"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-4"
        >
          <FormInput<MediaMetadataFormValues>
            name="label"
            label="Label"
            placeholder="Contoh: STNK / KIR / SIM B1"
            maxLength={50}
          />
          <FormDatePicker<MediaMetadataFormValues>
            name="expires_at"
            label="Masa Berlaku (Opsional)"
            placeholder="Pilih tanggal..."
          />
          <FormDialogFooter
            onCancel={() => {
              onOpenChange(false);
            }}
            submitLabel="Simpan Metadata"
            isSubmitting={mutation.isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
