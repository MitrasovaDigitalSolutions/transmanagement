"use client";

import { Eraser, Loader2, PenLine, Upload } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { uploadCompanyAdminSignatureAction } from "@/features/company-settings/actions/company-settings.actions";
import {
  CompanySignatureSurface,
  type CompanySignatureSurfaceHandle,
} from "@/features/company-settings/components/company-signature-surface";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { queryKeys } from "@/lib/query-keys";
import type { CompanySetting } from "@/types/domain.types";

interface CompanySignatureEditDialogProps {
  open: boolean;
  company: CompanySetting;
  onOpenChange: (open: boolean) => void;
  onUpdated: (next: CompanySetting) => void;
}

async function createSignatureFormData(dataUrl: string): Promise<FormData> {
  const response = await fetch(dataUrl);
  if (!response.ok) {
    throw new Error("Gagal menyiapkan gambar tanda tangan.");
  }
  const image = await response.blob();
  const formData = new FormData();
  formData.append(
    "signature",
    new File([image], "tanda-tangan-admin.png", { type: "image/png" })
  );
  return formData;
}

/** Modal canvas dialog to draw and upload the company admin signature. */
export function CompanySignatureEditDialog({
  open,
  company,
  onOpenChange,
  onUpdated,
}: CompanySignatureEditDialogProps): React.JSX.Element {
  const surfaceRef = useRef<CompanySignatureSurfaceHandle | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInkChange = useCallback((nextHasInk: boolean): void => {
    setHasInk(nextHasInk);
  }, []);
  const handleBeginStroke = useCallback((): void => {
    setError(null);
  }, []);

  const uploadMutation = useCrudMutation<FormData, CompanySetting>({
    mutationFn: uploadCompanyAdminSignatureAction,
    invalidateKeys: [queryKeys.companySetting.all],
    onSuccess: (nextCompany) => {
      onUpdated(nextCompany);
      onOpenChange(false);
      surfaceRef.current?.clear();
      setHasInk(false);
      setError(null);
    },
    onError: (result) => {
      setError(result.fieldErrors?.signature.at(0) ?? result.message);
    },
  });

  const handleSave = (): void => {
    const dataUrl = surfaceRef.current?.toDataUrl();
    if (!dataUrl) {
      setError("Tanda tangan belum dibuat.");
      return;
    }

    void createSignatureFormData(dataUrl).then(
      (formData) => {
        uploadMutation.mutate(formData);
      },
      (reason: unknown) => {
        setError(
          reason instanceof Error
            ? reason.message
            : "Gagal menyiapkan tanda tangan."
        );
      }
    );
  };

  const isSaving = uploadMutation.isPending;
  const handleOpenChange = (nextOpen: boolean): void => {
    if (!nextOpen && isSaving) return;
    if (!nextOpen) {
      surfaceRef.current?.clear();
      setHasInk(false);
      setError(null);
    }
    onOpenChange(nextOpen);
  };

  return (
    <BaseDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={
        <>
          <PenLine className="size-4 text-primary" />
          {company.admin_signature_url
            ? "Ubah Tanda Tangan Admin"
            : "Buat Tanda Tangan Admin"}
        </>
      }
      description="Tanda tangan ini akan dicetak pada kwitansi dan SPJ."
      size="md"
      showCloseButton={!isSaving}
      footer={
        <div className="flex flex-col-reverse gap-2 border-t border-border bg-muted/30 px-4 py-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => {
              handleOpenChange(false);
            }}
            className="h-10 w-full rounded-xl sm:h-9 sm:w-auto"
          >
            Batal
          </Button>
          <Button
            type="button"
            disabled={!hasInk || isSaving}
            onClick={handleSave}
            className="h-10 w-full gap-1.5 rounded-xl font-semibold sm:h-9 sm:w-auto"
          >
            {isSaving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Upload className="size-3.5" />
            )}
            <span>{isSaving ? "Menyimpan..." : "Simpan Tanda Tangan"}</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-3 pb-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            Gambar tanda tangan di atas garis bantu berikut.
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!hasInk || isSaving}
            onClick={() => {
              surfaceRef.current?.clear();
              setHasInk(false);
              setError(null);
            }}
            className="h-8 shrink-0 gap-1.5 rounded-lg px-2.5 text-xs"
          >
            <Eraser className="size-3.5" />
            <span>Bersihkan</span>
          </Button>
        </div>

        <CompanySignatureSurface
          ref={surfaceRef}
          onInkChange={handleInkChange}
          onBeginStroke={handleBeginStroke}
        />
        <p className="text-[11px] text-muted-foreground">
          Gunakan mouse, stylus, atau jari. Pastikan hasilnya terbaca sebelum disimpan.
        </p>
        {error ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    </BaseDialog>
  );
}
