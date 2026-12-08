"use client";

import type { ComponentProps } from "react";
import {
  Controller,
  useFormContext,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { getFieldError } from "@/components/forms/form-utils";
import { NominalInput } from "@/components/ui/nominal-input";
import { cn } from "@/lib/utils";

interface FormNominalInputProps<T extends FieldValues>
  extends Omit<
    ComponentProps<typeof NominalInput>,
    "name" | "value" | "isError" | "onValueChange"
  > {
  name: FieldPath<T>;
  label?: string;
  helperText?: string;
  containerClassName?: string;
  valueAs?: "string" | "number";
  onValueChange?: (val: number | null) => void;
}

export function FormNominalInput<T extends FieldValues>({
  name,
  label,
  helperText,
  containerClassName,
  required,
  disabled,
  valueAs = "string",
  onValueChange,
  ...props
}: FormNominalInputProps<T>): React.JSX.Element {
  const {
    control,
    formState: { errors },
  } = useFormContext<T>();

  const errorMsg = getFieldError(errors, name);
  const hasError = Boolean(errorMsg);
  const captionText = errorMsg ?? helperText;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <div className={cn("space-y-1.5", containerClassName)}>
          {label ? (
            <label
              htmlFor={name}
              className="block text-xs font-semibold text-foreground/90"
            >
              <span>{label}</span>
              {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
            </label>
          ) : null}

          <NominalInput
            id={name}
            name={name}
            value={value}
            disabled={disabled}
            isError={hasError}
            onValueChange={(val) => {
              if (valueAs === "number") {
                onChange(val);
              } else {
                onChange(val === null ? "" : String(val));
              }
              onValueChange?.(val);
            }}
            {...props}
          />

          {captionText ? (
            <p
              className={cn(
                "text-[11px]",
                hasError
                  ? "font-medium text-rose-500"
                  : "text-muted-foreground"
              )}
            >
              {captionText}
            </p>
          ) : null}
        </div>
      )}
    />
  );
}
