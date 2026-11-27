"use client";

import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ScheduleModalFooterProps {
  isEdit: boolean;
  canDelete: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  onDelete: () => void;
  onCancel: () => void;
}

export function ScheduleModalFooter({
  isEdit,
  canDelete,
  isSaving,
  isDeleting,
  onDelete,
  onCancel,
}: ScheduleModalFooterProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
      {canDelete ? (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={isSaving || isDeleting}
          onClick={onDelete}
          className="h-9 gap-1.5 rounded-xl text-xs"
        >
          <Trash2 className="size-3.5" />
          <span>Hapus</span>
        </Button>
      ) : (
        <span />
      )}

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onCancel}
          className="h-9 rounded-xl px-4 text-xs font-semibold"
        >
          Batal
        </Button>
        <Button
          type="submit"
          disabled={isSaving}
          className="h-9 gap-1.5 rounded-xl px-5 text-xs font-semibold"
        >
          {isSaving ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <span>{isEdit ? "Simpan Perubahan" : "Simpan Jadwal"}</span>
          )}
        </Button>
      </div>
    </div>
  );
}
