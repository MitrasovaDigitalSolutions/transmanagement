"use client";

import * as React from "react";
import { Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  HOUR_OPTIONS,
  formatTimeParts,
  getCurrentJakartaTime,
  getMinuteOptions,
  parseManualTimeInput,
  parseTimeValue,
  type MinuteStep,
} from "@/components/ui/time-picker.utils";
import { cn } from "@/lib/utils";

export interface TimePickerProps {
  value?: string | null;
  onChange?: (time: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
  clearable?: boolean;
  size?: "sm" | "md" | "lg";
  minuteStep?: MinuteStep;
  suffix?: string;
  id?: string;
  invalid?: boolean;
  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
}

const SIZE_CLASSES: Record<NonNullable<TimePickerProps["size"]>, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-3.5 text-xs",
  lg: "h-11 px-4 text-sm",
};

interface TimePickerColumnProps {
  title: string;
  items: readonly string[];
  selectedValue: string | undefined;
  onSelect: (item: string) => void;
}

function TimePickerColumn({
  title,
  items,
  selectedValue,
  onSelect,
}: TimePickerColumnProps): React.JSX.Element {
  return (
    <div className="flex flex-col">
      <p className="border-b border-border/70 bg-muted/40 px-2.5 py-1.5 text-center text-[11px] font-semibold text-muted-foreground">
        {title}
      </p>
      <ScrollArea className="h-44">
        <div className="space-y-0.5 p-1.5">
          {items.map((item) => {
            const isSelected = selectedValue === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  onSelect(item);
                }}
                className={cn(
                  "flex min-h-9 w-full items-center justify-center rounded-lg py-2 text-sm tabular-nums transition-colors sm:min-h-0 sm:py-1.5 sm:text-xs",
                  isSelected
                    ? "bg-primary font-semibold text-primary-foreground shadow-2xs"
                    : "text-foreground hover:bg-muted"
                )}
              >
                {item}
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}

export const TimePicker = React.forwardRef<HTMLButtonElement, TimePickerProps>(
  (
    {
      value,
      onChange,
      placeholder = "Pilih jam...",
      disabled = false,
      className,
      buttonClassName,
      clearable = true,
      size = "md",
      minuteStep = 5,
      suffix,
      id,
      invalid = false,
      onKeyDown,
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false);
    const [manualInput, setManualInput] = React.useState("");
    const [manualError, setManualError] = React.useState(false);

    const parsed = React.useMemo(() => parseTimeValue(value), [value]);
    const normalizedValue = parsed
      ? formatTimeParts(parsed.hour, parsed.minute)
      : "";
    const minuteOptions = React.useMemo(
      () => getMinuteOptions(minuteStep, parsed?.minute),
      [minuteStep, parsed?.minute]
    );

    const handleOpenChange = (nextOpen: boolean): void => {
      if (nextOpen) {
        setManualInput(normalizedValue);
        setManualError(false);
      }
      setOpen(nextOpen);
    };

    const handleSelectHour = (hour: string): void => {
      const next = formatTimeParts(hour, parsed?.minute ?? "00");
      setManualInput(next);
      setManualError(false);
      onChange?.(next);
    };

    const handleSelectMinute = (minute: string): void => {
      const next = formatTimeParts(parsed?.hour ?? "00", minute);
      setManualInput(next);
      setManualError(false);
      onChange?.(next);
    };

    const handleApplyManual = (closeOnValid: boolean): void => {
      const trimmed = manualInput.trim();
      if (!trimmed) {
        if (clearable) {
          onChange?.("");
        }
        setManualError(false);
        if (closeOnValid) setOpen(false);
        return;
      }
      const next = parseManualTimeInput(trimmed);
      if (!next) {
        setManualError(true);
        return;
      }
      setManualInput(next);
      setManualError(false);
      onChange?.(next);
      if (closeOnValid) setOpen(false);
    };

    const handleSelectNow = (): void => {
      const nowTime = getCurrentJakartaTime();
      setManualInput(nowTime);
      setManualError(false);
      onChange?.(nowTime);
    };

    const handleClear = (e: React.MouseEvent<HTMLButtonElement>): void => {
      e.stopPropagation();
      setManualInput("");
      setManualError(false);
      onChange?.("");
    };

    return (
      <div className={cn("relative w-full", className)}>
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger
            disabled={disabled}
            render={
              <button
                ref={ref}
                id={id}
                type="button"
                disabled={disabled}
                onKeyDown={onKeyDown}
                data-open={open || undefined}
                data-invalid={invalid ? "true" : undefined}
                className={cn(
                  "flex w-full items-center justify-start rounded-xl border border-border bg-card pr-9 text-left font-normal text-foreground transition-all outline-none select-none",
                  "hover:border-ring/50 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20",
                  "data-[open]:border-primary data-[open]:ring-3 data-[open]:ring-primary/20",
                  "data-[invalid=true]:border-rose-500 data-[invalid=true]:ring-3 data-[invalid=true]:ring-rose-500/20",
                  "disabled:cursor-not-allowed disabled:bg-muted/60 disabled:opacity-60",
                  SIZE_CLASSES[size],
                  !normalizedValue && "text-muted-foreground",
                  buttonClassName
                )}
              />
            }
          >
            <Clock
              className={cn(
                "mr-2 size-4 shrink-0 text-muted-foreground transition-colors",
                normalizedValue && "text-primary"
              )}
            />
            {normalizedValue ? (
              <span className="truncate font-medium tabular-nums">
                {suffix ? `${normalizedValue} ${suffix}` : normalizedValue}
              </span>
            ) : (
              <span className="truncate font-normal text-muted-foreground">
                {placeholder}
              </span>
            )}
          </PopoverTrigger>

          <PopoverContent
            className="w-[min(17rem,calc(100vw-2rem))] overflow-hidden p-0"
            align="start"
          >
            <div className="space-y-1 p-2.5">
              <Input
                value={manualInput}
                onChange={(e) => {
                  setManualInput(e.target.value);
                  if (manualError) setManualError(false);
                }}
                onBlur={() => {
                  if (manualInput.trim()) {
                    const next = parseManualTimeInput(manualInput);
                    if (next) {
                      setManualInput(next);
                      setManualError(false);
                      onChange?.(next);
                    }
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApplyManual(true);
                  }
                }}
                placeholder="Ketik jam (cth. 08:30)"
                inputMode="numeric"
                maxLength={5}
                aria-label="Input jam manual"
                aria-invalid={manualError || undefined}
                className="h-9 rounded-lg px-2.5 text-sm tabular-nums sm:h-8 sm:text-xs"
              />
              {manualError ? (
                <p className="text-[10px] font-medium text-rose-500">
                  Format jam tidak valid (00:00–23:59)
                </p>
              ) : null}
            </div>

            <Separator />

            <div className="grid grid-cols-2 divide-x divide-border">
              <TimePickerColumn
                title="Jam"
                items={HOUR_OPTIONS}
                selectedValue={parsed?.hour}
                onSelect={handleSelectHour}
              />
              <TimePickerColumn
                title="Menit"
                items={minuteOptions}
                selectedValue={parsed?.minute}
                onSelect={handleSelectMinute}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between gap-2 px-2.5 py-2">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleSelectNow}
                className="h-8 rounded-lg text-[11px] font-medium text-primary sm:h-7"
              >
                Sekarang
              </Button>
              <Button
                type="button"
                size="xs"
                onClick={() => {
                  handleApplyManual(true);
                  if (!manualInput.trim()) setOpen(false);
                }}
                className="h-8 rounded-lg text-[11px] font-semibold sm:h-7"
              >
                Selesai
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {clearable && normalizedValue && !disabled ? (
          <button
            type="button"
            aria-label="Hapus jam"
            onClick={handleClear}
            className="absolute top-1/2 right-2.5 z-10 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-muted-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>
    );
  }
);

TimePicker.displayName = "TimePicker";
