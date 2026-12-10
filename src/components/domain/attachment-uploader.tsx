"use client";

import { Loader2, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AttachmentDropzone } from "@/components/domain/attachment-dropzone";
import { UploadProgressBar } from "@/components/domain/upload-progress-bar";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { useUpload } from "@/hooks/use-upload";
import { cn } from "@/lib/utils";
import type { AttachmentCategory } from "@/types/domain.types";
import {
  DOCUMENT_ACCEPT,
  THUMBNAIL_ACCEPT,
  validateAttachmentFile,
} from "@/utils/file-validation";

interface AttachmentUploaderProps {
  endpoint: string;
  category: AttachmentCategory;
  defaultLabel?: string;
  showMetadataFields?: boolean;
  submitLabel?: string;
  compact?: boolean;
  onSuccess?: () => void;
  className?: string;
}

export function AttachmentUploader({
  endpoint,
  category,
  defaultLabel = "",
  showMetadataFields = category === "document",
  submitLabel = "Unggah Lampiran",
  compact = false,
  onSuccess,
  className,
}: AttachmentUploaderProps): React.JSX.Element {
  const { isUploading, progress, upload } = useUpload();
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState(defaultLabel);
  const [expiresAt, setExpiresAt] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);

  const isPublicImage = category === "thumbnail" || category === "photo";
  const accept = isPublicImage ? THUMBNAIL_ACCEPT : DOCUMENT_ACCEPT;
  const maxLabel = isPublicImage
    ? "JPG, PNG, WEBP maks. 5 MB"
    : "JPG, PNG, WEBP maks. 10 MB · PDF maks. 4,4 MB";

  const handleSelectFile = (selected: File | undefined): void => {
    if (!selected) return;
    const err = validateAttachmentFile(selected, category);
    setFileError(err);
    setFile(err ? null : selected);
  };

  const handleSubmit = async (): Promise<void> => {
    if (!file) {
      setFileError("Pilih file terlebih dahulu.");
      return;
    }
    const err = validateAttachmentFile(file, category);
    if (err) {
      setFileError(err);
      return;
    }

    const result = await upload(
      endpoint,
      {
        category,
        label: showMetadataFields ? label.trim() : undefined,
        expires_at: showMetadataFields ? expiresAt : undefined,
      },
      file
    );

    if (!result.success) {
      const message = result.fieldErrors?.file[0] ?? result.message;
      setFileError(message);
      toast.error(message);
      return;
    }

    toast.success(result.message);
    setFile(null);
    setLabel(defaultLabel);
    setExpiresAt("");
    setFileError(null);
    onSuccess?.();
  };

  return (
    <div className={cn("space-y-3", className)}>
      <AttachmentDropzone
        file={file}
        accept={accept}
        maxLabel={maxLabel}
        disabled={isUploading}
        compact={compact}
        onSelectFile={handleSelectFile}
        onClearFile={() => {
          setFile(null);
          setFileError(null);
        }}
      />

      {showMetadataFields ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            value={label}
            disabled={isUploading}
            maxLength={50}
            aria-label="Label Dokumen"
            placeholder="Label (Contoh: STNK / KIR / SIM)"
            onChange={(e) => {
              setLabel(e.target.value);
            }}
          />
          <DatePicker
            value={expiresAt}
            disabled={isUploading}
            placeholder="Masa berlaku (opsional)"
            onChange={setExpiresAt}
          />
        </div>
      ) : null}

      {isUploading ? <UploadProgressBar progress={progress} /> : null}

      {fileError ? (
        <p role="alert" className="text-xs font-medium text-rose-500">
          {fileError}
        </p>
      ) : null}

      <Button
        type="button"
        size="sm"
        disabled={!file || isUploading}
        onClick={() => {
          void handleSubmit();
        }}
        className={cn(
          "w-full gap-1.5 rounded-xl text-xs font-semibold sm:w-auto",
          compact ? "h-8" : "h-9"
        )}
      >
        {isUploading ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Upload className="size-3.5" />
        )}
        <span>{isUploading ? "Mengunggah..." : submitLabel}</span>
      </Button>
    </div>
  );
}
