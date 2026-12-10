"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AttachmentDropzone } from "@/components/domain/attachment-dropzone";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { useUpload } from "@/hooks/use-upload";
import type { Attachment } from "@/types/domain.types";
import {
  DOCUMENT_ACCEPT,
  THUMBNAIL_ACCEPT,
  validateAttachmentFile,
} from "@/utils/file-validation";

interface MediaReplaceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: Attachment | null;
}

export function MediaReplaceDialog({
  open,
  onOpenChange,
  item,
}: MediaReplaceDialogProps): React.JSX.Element {
  const router = useRouter();
  const { isUploading, progress, upload } = useUpload();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const category = item?.category ?? "document";
  const isPublicImage = category === "thumbnail" || category === "photo";
  const accept = isPublicImage ? THUMBNAIL_ACCEPT : DOCUMENT_ACCEPT;
  const maxLabel = isPublicImage
    ? "JPG, PNG, WEBP maks. 5 MB"
    : "JPG, PNG, WEBP maks. 10 MB · PDF maks. 4,4 MB";

  const handleSelect = (selected: File | undefined): void => {
    if (!selected) {
      return;
    }
    const err = validateAttachmentFile(selected, category);
    if (err) {
      setError(err);
      setFile(null);
      return;
    }
    setError(null);
    setFile(selected);
  };

  const handleReplace = async (): Promise<void> => {
    if (!item || !file) {
      return;
    }
    const result = await upload(`/api/uploads/media/${item.id}/replace`, {}, file);
    if (!result.success) {
      const msg = result.fieldErrors?.file[0] ?? result.message;
      setError(msg);
      toast.error(msg);
      return;
    }
    toast.success(result.message);
    setFile(null);
    setError(null);
    onOpenChange(false);
    router.refresh();
  };

  return (
    <BaseDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setFile(null);
          setError(null);
        }
        onOpenChange(nextOpen);
      }}
      title="Ganti File Media"
      description={item ? `Mengganti "${item.original_name}"` : undefined}
      size="sm"
    >
      <div className="space-y-4">
        <AttachmentDropzone
          file={file}
          accept={accept}
          maxLabel={maxLabel}
          disabled={isUploading}
          onSelectFile={handleSelect}
          onClearFile={() => {
            setFile(null);
            setError(null);
          }}
        />

        {isUploading ? (
          <div className="space-y-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-right text-[11px] text-muted-foreground">
              {progress}%
            </p>
          </div>
        ) : null}

        {error ? (
          <p className="text-xs font-medium text-rose-500">{error}</p>
        ) : null}

        <div className="flex justify-end gap-2 border-t border-border pt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading}
            onClick={() => {
              onOpenChange(false);
            }}
            className="rounded-xl text-xs"
          >
            Batal
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!file || isUploading}
            onClick={() => {
              void handleReplace();
            }}
            className="gap-1.5 rounded-xl text-xs font-semibold"
          >
            {isUploading ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Mengganti...</span>
              </>
            ) : (
              <span>Simpan File Baru</span>
            )}
          </Button>
        </div>
      </div>
    </BaseDialog>
  );
}
