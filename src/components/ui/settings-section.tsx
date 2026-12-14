import type { LucideIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

interface SettingsSectionProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  badge?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/** Structured Stripe/Linear-style settings panel with header, padded body, and optional footer. */
export function SettingsSection({
  title,
  description,
  icon: Icon,
  badge,
  footer,
  className,
  children,
}: SettingsSectionProps): React.JSX.Element {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card shadow-2xs",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-border/70 px-4 py-3 sm:px-5 sm:py-3.5">
        <div className="flex min-w-0 items-start gap-2.5">
          {Icon ? (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="size-4" />
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-foreground">
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {badge ? <div className="shrink-0">{badge}</div> : null}
      </div>

      <div className="p-4 sm:p-5">{children}</div>

      {footer ? (
        <div className="border-t border-border/70 bg-muted/25 px-4 py-3 sm:px-5">
          {footer}
        </div>
      ) : null}
    </section>
  );
}
