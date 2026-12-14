"use client";

import type { LucideIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
  count?: number;
  title?: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  variant?: "primary" | "card";
  size?: "sm" | "md";
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
}

const CONTAINER_VARIANTS = {
  card: "border border-border bg-muted/60",
  primary: "border border-border bg-card shadow-2xs",
};

const ACTIVE_VARIANTS = {
  card: "bg-card text-foreground shadow-2xs",
  primary: "bg-primary text-primary-foreground shadow-2xs",
};

const INACTIVE_CLASS = "text-muted-foreground hover:text-foreground";

/** Accessible segmented tab control with optional icons, counts, and equal-width grid layout. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  variant = "card",
  size = "sm",
  fullWidth = false,
  ariaLabel,
  className,
}: SegmentedControlProps<T>): React.JSX.Element {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      style={
        fullWidth
          ? { gridTemplateColumns: `repeat(${Math.max(options.length, 1)}, minmax(0, 1fr))` }
          : undefined
      }
      className={cn(
        "gap-0.5 rounded-xl p-0.5",
        fullWidth ? "grid w-full" : "inline-flex items-center",
        CONTAINER_VARIANTS[variant],
        className
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            title={option.title}
            aria-pressed={isActive}
            onClick={() => {
              onValueChange(option.value);
            }}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors",
              size === "sm" ? "h-7 px-2.5 text-[11px]" : "h-8 px-3 text-xs",
              isActive ? ACTIVE_VARIANTS[variant] : INACTIVE_CLASS
            )}
          >
            {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
            <span className="truncate">{option.label}</span>
            {option.count !== undefined ? (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums",
                  isActive
                    ? "bg-background/20 text-current"
                    : "bg-background text-muted-foreground"
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
