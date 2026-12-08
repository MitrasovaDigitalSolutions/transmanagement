"use client";

import type * as React from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { NominalCalculator } from "@/components/ui/nominal-calculator";
import { cn } from "@/lib/utils";

export interface NominalInputProps
  extends Omit<
    React.ComponentProps<typeof Input>,
    "value" | "onChange" | "prefix"
  > {
  value?: string | number | null;
  onValueChange?: (val: number | null) => void;
  inputRef?: React.Ref<HTMLInputElement>;
  isError?: boolean;
  prefix?: string | null;
  showCalculator?: boolean;
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && typeof ref === "object" && "current" in ref) {
    ref.current = value;
  }
}

export function formatNominal(
  val: string | number | null | undefined
): string {
  if (val === null || val === undefined || val === "") return "";
  const numStr = String(val).replace(/\D/g, "");
  if (!numStr) return "";
  return new Intl.NumberFormat("id-ID").format(Number(numStr));
}

function toNumericValue(val: string | number | null | undefined): number | null {
  if (val === null || val === undefined || val === "") return null;
  const digits = String(val).replace(/\D/g, "");
  if (!digits) return null;
  const parsed = Number(digits);
  return Number.isFinite(parsed) ? parsed : null;
}

export function NominalInput({
  value,
  onValueChange,
  inputRef: externalInputRef,
  isError,
  prefix = "Rp",
  showCalculator = true,
  className,
  disabled,
  ...props
}: NominalInputProps): React.JSX.Element {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [cursorPosition, setCursorPosition] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (inputRef.current && cursorPosition !== null) {
      inputRef.current.setSelectionRange(cursorPosition, cursorPosition);
      setCursorPosition(null);
    }
  }, [cursorPosition]);

  const displayValue = formatNominal(value);
  const numericValue = toNumericValue(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const input = e.target;
    const rawValue = input.value;

    if (rawValue === "") {
      onValueChange?.(null);
      return;
    }

    const cleanValue = rawValue.replace(/\D/g, "");
    const selectionStart = input.selectionStart ?? 0;
    const digitsBeforeCursor = rawValue
      .slice(0, selectionStart)
      .replace(/\D/g, "").length;

    const newFormatted = formatNominal(cleanValue);
    let newSelectionStart = 0;
    let digitsCount = 0;
    for (let i = 0; i < newFormatted.length; i += 1) {
      if (digitsCount === digitsBeforeCursor) break;
      if (/\d/.test(newFormatted.charAt(i))) {
        digitsCount += 1;
      }
      newSelectionStart = i + 1;
    }

    const parsed = cleanValue === "" ? null : Number(cleanValue);
    onValueChange?.(parsed);
    setCursorPosition(newSelectionStart);
  };

  return (
    <div className="relative flex w-full items-center">
      {prefix ? (
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold text-muted-foreground select-none">
          {prefix}
        </span>
      ) : null}

      <Input
        ref={(node) => {
          inputRef.current = node;
          assignRef(externalInputRef, node);
        }}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        disabled={disabled}
        aria-invalid={Boolean(isError)}
        className={cn(
          "font-mono tabular-nums",
          prefix && "pl-9",
          showCalculator && "pr-9",
          isError && "border-rose-500 focus-visible:ring-rose-500/20",
          className
        )}
        {...props}
      />

      {showCalculator ? (
        <div className="absolute top-1/2 right-1.5 z-10 -translate-y-1/2">
          <NominalCalculator
            value={numericValue}
            disabled={disabled}
            onApply={(nextVal) => {
              onValueChange?.(nextVal);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
