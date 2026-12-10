"use client";

import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FileText, Upload, X } from "lucide-react";
import type { ChangeEvent, DragEvent } from "react";
import { useState } from "react";
import {
  useFormContext,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

interface FormFileUploadProps<T extends FieldValues> {
  name: FieldPath<T>;
  label?: string;
  accept?: string;
  maxSizeMb?: number;
}

export function FormFileUpload<T extends FieldValues>({
  name,
  label,
  accept = ".pdf,.jpg,.jpeg,.png,.doc,.docx",
  maxSizeMb = 10,
}: FormFileUploadProps<T>): React.JSX.Element {
  const {
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useFormContext<T>();

  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const error = errors[name]?.message as string | undefined;

  const processSelectedFile = (file: File | undefined): void => {
    if (!file) {
      return;
    }

    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(name, {
        type: "manual",
        message: `Ukuran file melebihi batas maksimal ${maxSizeMb}MB`,
      });
      return;
    }

    clearErrors(name);
    setFileName(file.name);
    setValue(name, file as never, { shouldValidate: true });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>): void => {
    processSelectedFile(e.target.files?.[0]);
  };

  const handleDragOver = (e: DragEvent<HTMLLabelElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLLabelElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    const related = e.relatedTarget;
    if (!(related instanceof Node) || !e.currentTarget.contains(related)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    processSelectedFile(e.dataTransfer.files[0]);
  };

  const handleRemove = (): void => {
    setFileName(null);
    clearErrors(name);
    setValue(name, null as never, { shouldValidate: true });
  };

  return (
    <FormField id={name} label={label} error={error}>
      {!fileName ? (
        <label
          htmlFor={name}
          onDragEnter={handleDragOver}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 transition-colors",
            isDragging
              ? "border-primary bg-primary/10 ring-2 ring-primary/20"
              : "border-border bg-muted/60 hover:border-primary/50 hover:bg-muted/50"
          )}
        >
          <Upload className="size-6 text-muted-foreground" />
          <span className="mt-2 text-xs font-semibold text-foreground/90">
            {isDragging ? "Lepaskan file di sini" : "Klik atau seret dokumen / gambar ke sini"}
          </span>
          <span className="mt-0.5 text-[11px] text-muted-foreground">
            PDF, JPG, PNG, DOC (Maks. {maxSizeMb}MB)
          </span>
          <input
            id={name}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      ) : (
        <div className="flex items-center justify-between rounded-2xl border border-border bg-muted/60 px-4 py-3">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <FileText className="size-5 shrink-0 text-primary" />
            <span className="truncate text-xs font-medium text-foreground">
              {fileName}
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={handleRemove}
            className="size-7 rounded-full text-muted-foreground hover:text-rose-500"
          >
            <X className="size-4" />
          </Button>
        </div>
      )}
    </FormField>
  );
}
