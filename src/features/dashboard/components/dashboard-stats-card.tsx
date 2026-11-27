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
      <Card className="flex flex-row items-center justify-between gap-3.5 rounded-xl border border-border bg-card p-3.5 shadow-2xs transition-all duration-150 group-hover:border-primary/40 group-hover:shadow-sm">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-2xs">
            <Icon className="size-4.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-muted-foreground">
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
        </div>

        {badge ? (
          <span className="shrink-0 rounded-md border border-rose-500/25 bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:bg-rose-950/60 dark:text-rose-300">
            {badge}
          </span>
        ) : (
          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-primary" />
        )}
      </Card>
    </Link>
  );
}
