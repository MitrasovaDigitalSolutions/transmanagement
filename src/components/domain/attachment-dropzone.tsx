"use client";

import { FileUp, Upload, X } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/utils/format";

interface AttachmentDropzoneProps {
  file: File | null;
  accept: string;
  maxLabel: string;
  disabled: boolean;
  onSelectFile: (file: File | undefined) => void;
  onClearFile: () => void;
}

export function AttachmentDropzone({
  file,
  accept,
  maxLabel,
  disabled,
  onSelectFile,
  onClearFile,
}: AttachmentDropzoneProps): React.JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        className="hidden"
        onChange={(e) => {
          onSelectFile(e.target.files?.[0]);
        }}
      />

      {!file ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            inputRef.current?.click();
          }}
          className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/40 px-4 py-5 text-center transition-colors hover:border-primary/50 hover:bg-primary/5 disabled:opacity-60"
        >
          <Upload className="size-5 text-primary" />
          <span className="mt-2 text-xs font-semibold text-foreground">
            Pilih file untuk diunggah
          </span>
          <span className="mt-0.5 text-[11px] text-muted-foreground">
            {maxLabel}
          </span>
        </button>
      ) : (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/50 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileUp className="size-4 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-foreground">
                {file.name}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {formatFileSize(file.size)}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={disabled}
            aria-label="Hapus file terpilih"
            onClick={() => {
              if (inputRef.current) {
                inputRef.current.value = "";
              }
              onClearFile();
            }}
          >
            <X className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
