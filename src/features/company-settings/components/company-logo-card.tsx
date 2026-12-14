"use client";

import imageCompression from "browser-image-compression";
import { Image as ImageIcon, Loader2, Trash2, Upload, X } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ui/image-upload";
import { SectionCard } from "@/components/ui/section-card";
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

function renderLogoFooter(params: {
  pendingFile: File | null;
  hasLogo: boolean;
  isBusy: boolean;
  isUploading: boolean;
  onClearPending: () => void;
  onUpload: () => void;
  onRequestDelete: () => void;
}): React.JSX.Element {
  if (params.pendingFile) {
    return (
      <div className="flex items-center justify-end gap-2 border-t border-border/70 pt-2.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={params.isBusy}
          onClick={params.onClearPending}
          className="h-9 gap-1.5 rounded-xl px-3 text-xs"
        >
          <X className="size-3.5" />
          <span>Batal</span>
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={params.isBusy}
          onClick={params.onUpload}
          className="h-9 flex-1 gap-1.5 rounded-xl px-3.5 text-xs font-semibold sm:flex-none"
        >
          {params.isUploading ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              <span>Mengunggah...</span>
            </>
          ) : (
            <>
              <Upload className="size-3.5" />
              <span>Simpan Logo</span>
            </>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5">
      <span className="truncate text-[11px] text-muted-foreground">
        {params.hasLogo
          ? "Logo aktif di aplikasi & jadwal publik."
          : "Menggunakan ikon armada default."}
      </span>
      {params.hasLogo ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={params.isBusy}
          onClick={params.onRequestDelete}
          className="h-8 shrink-0 gap-1.5 rounded-lg border-rose-200 px-2.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
        >
          <Trash2 className="size-3" />
          <span>Hapus</span>
        </Button>
      ) : null}
    </div>
  );
}

/** Company brand logo uploader card with client-side compression and clean actions. */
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
      if (serverMsg) setFileError(serverMsg);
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
    <SectionCard
      title="Logo Perusahaan"
      subtitle="PNG, JPG, WEBP · Maks. 5 MB · Rasio 1:1"
      icon={ImageIcon}
    >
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
        previewClassName="h-28 bg-muted/40"
        onErrorChange={setFileError}
      />

      {fileError ? (
        <p className="text-xs font-medium text-rose-500">{fileError}</p>
      ) : null}

      {renderLogoFooter({
        pendingFile,
        hasLogo: Boolean(company.logo_url),
        isBusy,
        isUploading: uploadMutation.isPending,
        onClearPending: () => {
          setPendingFile(null);
          setFileError(null);
          setUploadKey((k) => k + 1);
        },
        onUpload: () => {
          if (pendingFile) uploadMutation.mutate(pendingFile);
        },
        onRequestDelete: () => {
          setConfirmDelete(true);
        },
      })}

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
    </SectionCard>
  );
}
