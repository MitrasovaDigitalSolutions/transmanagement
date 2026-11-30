import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

interface DashboardStatsCardProps {
  label: string;
  value: number | string;
  sublabel?: string;
  icon: LucideIcon;
  href: string;
  badge?: string;
  hasError?: boolean;
}

export function DashboardStatsCard({
  label,
  value,
  sublabel,
  icon: Icon,
  href,
  badge,
  hasError = false,
}: DashboardStatsCardProps): React.JSX.Element {
  return (
    <Link href={href} className="group block">
      <Card className="grid grid-cols-[auto_1fr] items-center gap-x-2.5 gap-y-2 rounded-xl border border-border bg-card p-3 shadow-2xs transition-all duration-150 group-hover:border-primary/40 group-hover:shadow-sm sm:flex sm:flex-row sm:items-center sm:justify-between sm:gap-3.5 sm:p-3.5">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-2xs sm:order-1 sm:size-10">
          <Icon className="size-4 sm:size-4.5" />
        </div>

        <div className="justify-self-end sm:order-3 sm:shrink-0">
          {badge ? (
            <span className="inline-block rounded-md border border-rose-500/25 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 sm:text-[11px] dark:bg-rose-950/60 dark:text-rose-300">
              {badge}
            </span>
          ) : (
            <ArrowUpRight className="size-4 text-muted-foreground/60 transition-colors group-hover:text-primary" />
          )}
        </div>

        <div className="col-span-2 min-w-0 sm:order-2 sm:flex-1">
          <p className="truncate text-[11px] font-semibold text-muted-foreground sm:text-xs">
            {label}
          </p>
          <p className="mt-0.5 truncate text-base font-extrabold tracking-tight text-foreground tabular-nums">
            {hasError ? "—" : value}
          </p>
          {sublabel ? (
            <p className="truncate text-[11px] font-medium text-muted-foreground">
              {sublabel}
            </p>
          ) : null}
        </div>
      </Card>
    </Link>
  );
}
