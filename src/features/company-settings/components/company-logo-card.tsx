"use client";

import imageCompression from "browser-image-compression";
import { Image as ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ImageUpload } from "@/components/ui/image-upload";
import {
  deleteCompanyLogoAction,
  uploadCompanyLogoAction,
} from "@/features/company-settings/actions/company-settings.actions";
import { useCrudMutation } from "@/hooks/use-crud-mutation";
import { queryKeys } from "@/lib/query-keys";
import type { CompanySetting } from "@/types/domain.types";
import { THUMBNAIL_ACCEPT, validateAttachmentFile } from "@/utils/file-validation";

interface CompanyLogoCardProps {
  company: CompanySetting;
  onUpdated: (next: CompanySetting) => void;
}

const COMPRESS_THRESHOLD_BYTES = 1.4 * 1024 * 1024;

async function prepareLogoFile(file: File): Promise<File> {
  if (file.size <= COMPRESS_THRESHOLD_BYTES) {
    return file;
  }
  try {
    const compressed = await imageCompression(file, {
      maxSizeMB: 1.4,
      maxWidthOrHeight: 1024,
      useWebWorker: true,
    });
    return new File([compressed], file.name, {
      type: compressed.type || file.type,
    });
  } catch {
    return file;
  }
}

async function submitLogoUpload(file: File) {
  const prepared = await prepareLogoFile(file);
  const formData = new FormData();
  formData.append("logo", prepared);
  return uploadCompanyLogoAction(formData);
}

export function CompanyLogoCard({
  company,
  onUpdated,
}: CompanyLogoCardProps): React.JSX.Element {
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploadKey, setUploadKey] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSavedSetting = (data: CompanySetting): void => {
    setConfirmDelete(false);
    setPendingFile(null);
    setFileError(null);
    setUploadKey((k) => k + 1);
    onUpdated(data);
  };

  const uploadMutation = useCrudMutation<File, CompanySetting>({
    mutationFn: submitLogoUpload,
    invalidateKeys: [queryKeys.companySetting.all],
    onSuccess: handleSavedSetting,
    onError: (res) => {
      const serverMsg = res.fieldErrors?.logo.at(0);
      if (serverMsg) {
        setFileError(serverMsg);
      }
    },
  });

  const deleteMutation = useCrudMutation<undefined, CompanySetting>({
    mutationFn: () => deleteCompanyLogoAction(),
    invalidateKeys: [queryKeys.companySetting.all],
    onSuccess: handleSavedSetting,
    onError: () => {
      setConfirmDelete(false);
    },
  });

  const handleFileChange = (file: File | null): void => {
    if (!file) {
      setPendingFile(null);
      return;
    }
    const validationErr = validateAttachmentFile(file, "thumbnail");
    if (validationErr) {
      setFileError(validationErr);
      setPendingFile(null);
      return;
    }
    setFileError(null);
    setPendingFile(file);
  };

  const isBusy = uploadMutation.isPending || deleteMutation.isPending;

  return (
    <Card className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <ImageIcon className="size-4 text-primary" />
          <h2 className="text-sm font-extrabold text-foreground">
            Logo Perusahaan
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Unggah logo PNG, JPG, JPEG, atau WEBP (maks. 5 MB). Disarankan rasio
          persegi (1:1) agar tampil tajam di sidebar dan header jadwal publik.
        </p>
      </div>

      <ImageUpload
        key={uploadKey}
        value={pendingFile}
        onChange={handleFileChange}
        initialUrl={company.logo_url}
        label="Logo Perusahaan"
        accept={THUMBNAIL_ACCEPT}
        maxSizeMB={5}
        aspectHint="1:1"
        disabled={isBusy}
        invalid={Boolean(fileError)}
        previewClassName="h-36 bg-muted/50"
        onErrorChange={setFileError}
      />

      {fileError ? (
        <p className="text-xs font-medium text-rose-500">{fileError}</p>
      ) : null}

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
        {company.logo_url ? (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isBusy}
            onClick={() => {
              setConfirmDelete(true);
            }}
            className="h-10 w-full gap-1.5 rounded-xl text-xs font-semibold sm:h-9 sm:w-auto"
          >
            <Trash2 className="size-3.5" />
            <span>Hapus Logo</span>
          </Button>
        ) : (
          <span className="text-[11px] text-muted-foreground">
            Belum ada logo khusus; ikon armada default digunakan.
          </span>
        )}

        <Button
          type="button"
          disabled={!pendingFile || isBusy}
          onClick={() => {
            if (pendingFile) {
              uploadMutation.mutate(pendingFile);
            }
          }}
          className="h-10 w-full gap-1.5 rounded-xl px-5 text-xs font-semibold sm:h-9 sm:w-auto"
        >
          {uploadMutation.isPending ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              <span>Mengunggah...</span>
            </>
          ) : (
            <>
              <Upload className="size-3.5" />
              <span>Unggah Logo</span>
            </>
          )}
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Hapus Logo Perusahaan?"
        description="Logo saat ini akan dihapus permanen dan tampilan akan kembali menggunakan ikon armada default."
        confirmLabel="Hapus Logo"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          deleteMutation.mutate(undefined);
        }}
      />
    </Card>
  );
}
