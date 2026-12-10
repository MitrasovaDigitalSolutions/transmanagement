"use client";

import { FileUp, Upload, X } from "lucide-react";
import { type DragEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatFileSize } from "@/utils/format";

interface AttachmentDropzoneProps {
  file: File | null;
  accept: string;
  maxLabel: string;
  disabled: boolean;
  compact?: boolean;
  onSelectFile: (file: File | undefined) => void;
  onClearFile: () => void;
}

interface DragHandlers {
  onDragEnter: (e: DragEvent<HTMLDivElement>) => void;
  onDragOver: (e: DragEvent<HTMLDivElement>) => void;
  onDragLeave: (e: DragEvent<HTMLDivElement>) => void;
  onDrop: (e: DragEvent<HTMLDivElement>) => void;
}

function buildDragHandlers(
  disabled: boolean,
  setIsDragging: (next: boolean) => void,
  onSelectFile: (file: File | undefined) => void
): DragHandlers {
  return {
    onDragEnter: (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled) setIsDragging(true);
    },
    onDragOver: (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled) {
        e.dataTransfer.dropEffect = "copy";
        setIsDragging(true);
      }
    },
    onDragLeave: (e) => {
      e.preventDefault();
      e.stopPropagation();
      const related = e.relatedTarget;
      if (!(related instanceof Node) || !e.currentTarget.contains(related)) {
        setIsDragging(false);
      }
    },
    onDrop: (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (disabled) return;
      const dropped =
        e.dataTransfer.files.length > 0 ? e.dataTransfer.files[0] : undefined;
      if (dropped) {
        onSelectFile(dropped);
      }
    },
  };
}

export function AttachmentDropzone({
  file,
  accept,
  maxLabel,
  disabled,
  compact = false,
  onSelectFile,
  onClearFile,
}: AttachmentDropzoneProps): React.JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const openPicker = (): void => {
    inputRef.current?.click();
  };

  const dragHandlers = buildDragHandlers(disabled, setIsDragging, onSelectFile);

  let content: React.JSX.Element;
  if (file) {
    content = (
      <div
        className={cn(
          "flex items-center justify-between gap-2 rounded-xl border bg-muted/50 px-3 py-2 transition-colors",
          isDragging ? "border-primary bg-primary/10 ring-2 ring-primary/20" : "border-border"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <FileUp className="size-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-foreground">{file.name}</p>
            <p className="text-[11px] text-muted-foreground">{formatFileSize(file.size)}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={disabled}
          aria-label="Hapus file terpilih"
          onClick={() => {
            if (inputRef.current) inputRef.current.value = "";
            onClearFile();
          }}
        >
          <X className="size-4" />
        </Button>
      </div>
    );
  } else if (compact) {
    content = (
      <button
        type="button"
        disabled={disabled}
        onClick={openPicker}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed px-3 py-2 text-left transition-colors disabled:opacity-60",
          isDragging
            ? "border-primary bg-primary/10 ring-2 ring-primary/20"
            : "border-border bg-muted/35 hover:border-primary/50 hover:bg-primary/5"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <Upload className="size-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-foreground">
              {isDragging ? "Lepaskan file di sini" : "Klik atau seret file ke sini"}
            </p>
            <p className="truncate text-[10px] text-muted-foreground">{maxLabel}</p>
          </div>
        </div>
        <span className="shrink-0 rounded-lg border border-border bg-card px-2 py-1 text-[11px] font-semibold text-foreground">
          Cari
        </span>
      </button>
    );
  } else {
    content = (
      <button
        type="button"
        disabled={disabled}
        onClick={openPicker}
        className={cn(
          "flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors disabled:opacity-60",
          isDragging
            ? "border-primary bg-primary/10 ring-2 ring-primary/20"
            : "border-border bg-muted/40 hover:border-primary/50 hover:bg-primary/5"
        )}
      >
        <Upload className="size-5 text-primary" />
        <span className="mt-2 text-xs font-semibold text-foreground">
          {isDragging ? "Lepaskan file di sini" : "Klik atau seret file ke sini"}
        </span>
        <span className="mt-0.5 text-[11px] text-muted-foreground">{maxLabel}</span>
      </button>
    );
  }

  return (
    <div {...dragHandlers}>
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
      {content}
    </div>
  );
}
