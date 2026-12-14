import type { LucideIcon } from "lucide-react";
import type * as React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type KpiMetricTone =
  | "default"
  | "primary"
  | "emerald"
  | "amber"
  | "rose"
  | "blue";

export interface KpiMetricCardProps {
  label: string;
  value: string | number;
  titleValue?: string;
  subtext?: string;
  icon?: LucideIcon;
  tone?: KpiMetricTone;
  compact?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<KpiMetricTone, string> = {
  default: "bg-muted text-muted-foreground",
  primary: "bg-primary/12 text-primary",
  emerald: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  amber: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  rose: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  blue: "bg-blue-500/12 text-blue-600 dark:text-blue-400",
};

const VALUE_ACCENT_CLASSES: Record<KpiMetricTone, string> = {
  default: "text-foreground",
  primary: "text-foreground",
  emerald: "text-emerald-700 dark:text-emerald-300",
  amber: "text-amber-700 dark:text-amber-300",
  rose: "text-rose-700 dark:text-rose-300",
  blue: "text-foreground",
};

/** Compact KPI summary card with soft icon tone, tabular value, and optional subtext. */
export function KpiMetricCard({
  label,
  value,
  titleValue,
  subtext,
  icon: Icon,
  tone = "default",
  compact = false,
  className,
}: KpiMetricCardProps): React.JSX.Element {
  return (
    <Card
      className={cn(
        "flex h-full flex-col justify-between gap-1.5 rounded-2xl border border-border bg-card shadow-2xs",
        compact ? "p-2.5" : "p-3 sm:p-3.5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-semibold text-muted-foreground">
          {label}
        </span>
        {Icon ? (
          <span
            className={cn(
              "flex shrink-0 items-center justify-center rounded-lg",
              compact ? "size-6" : "size-7",
              TONE_CLASSES[tone]
            )}
          >
            <Icon className={compact ? "size-3" : "size-3.5"} />
          </span>
        ) : null}
      </div>

      <div className="min-w-0">
        <p
          title={titleValue}
          className={cn(
            "truncate font-extrabold tracking-tight tabular-nums leading-tight",
            compact ? "text-sm sm:text-base" : "text-base sm:text-lg",
            VALUE_ACCENT_CLASSES[tone]
          )}
        >
          {value}
        </p>
        {subtext ? (
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {subtext}
          </p>
        ) : null}
      </div>
    </Card>
  );
}
