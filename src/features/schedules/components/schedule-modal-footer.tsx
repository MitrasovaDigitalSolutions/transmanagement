"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import type { ScheduleFormValues } from "@/features/schedules/schemas/schedule.schemas";
import { daysBetween } from "@/utils/date";

interface ScheduleModalFooterProps {
  isEdit: boolean;
  canDelete: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  deleteLabel?: string;
  createLabel?: string;
  onDelete: () => void;
  onCancel: () => void;
}

export function ScheduleModalFooter({
  isEdit,
  canDelete,
  isSaving,
  isDeleting,
  deleteLabel = "Hapus",
  createLabel = "Simpan Jadwal",
  onDelete,
  onCancel,
}: ScheduleModalFooterProps): React.JSX.Element {
  const { control } = useFormContext<ScheduleFormValues>();
  const startDate = useWatch({ control, name: "start_date" });
  const endDate = useWatch({ control, name: "end_date" }) ?? "";

  const isMultiDay = Boolean(
    !isEdit && startDate && endDate && endDate > startDate
  );
  const rangeDays = isMultiDay ? daysBetween(startDate, endDate) : 1;

  let submitLabel = createLabel;
  if (isEdit) {
    submitLabel = "Simpan Perubahan";
  } else if (isMultiDay) {
    submitLabel = `${createLabel} (${rangeDays} Hari)`;
  }

  return (
    <div className="sticky -bottom-5 z-10 -mx-5 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card/95 px-5 pt-3 pb-4 backdrop-blur-xs sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:pt-4 sm:pb-0">
      {canDelete ? (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={isSaving || isDeleting}
          onClick={onDelete}
          className="h-10 gap-1.5 rounded-xl text-xs sm:h-9"
        >
          <Trash2 className="size-3.5" />
          <span>{deleteLabel}</span>
        </Button>
      ) : (
        <span />
      )}

      <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onCancel}
          className="h-10 rounded-xl px-4 text-xs font-semibold sm:h-9"
        >
          Batal
        </Button>
        <Button
          type="submit"
          disabled={isSaving}
          className="h-10 flex-1 gap-1.5 rounded-xl px-5 text-xs font-semibold sm:h-9 sm:flex-none"
        >
          {isSaving ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <span>{submitLabel}</span>
          )}
        </Button>
      </div>
    </div>
  );
}
