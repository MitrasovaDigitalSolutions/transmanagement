"use client";

import { AlertTriangle } from "lucide-react";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";

interface BookingCloseConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinueEditing: () => void;
  onCloseKeepDraft: () => void;
  onDiscardDraftAndClose: () => void;
}

export function BookingCloseConfirmDialog({
  open,
  onOpenChange,
  onContinueEditing,
  onCloseKeepDraft,
  onDiscardDraftAndClose,
}: BookingCloseConfirmDialogProps): React.JSX.Element {
  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Data Booking Belum Disimpan"
      size="sm"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <AlertTriangle className="size-5" />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Perubahan pada formulir booking belum disimpan ke server. Apakah Anda
            ingin melanjutkan pengisian, menutup sementara dengan menyimpan draft,
            atau membuang draft?
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onDiscardDraftAndClose}
            className="h-9 rounded-xl text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive sm:h-8 sm:rounded-lg"
          >
            Buang Draft
          </Button>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCloseKeepDraft}
              className="h-9 rounded-xl text-xs font-semibold sm:h-8 sm:rounded-lg"
            >
              Simpan Draft & Tutup
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onContinueEditing}
              className="h-9 rounded-xl px-4 text-xs font-semibold sm:h-8 sm:rounded-lg"
            >
              Lanjut Isi Form
            </Button>
          </div>
        </div>
      </div>
    </BaseDialog>
  );
}
