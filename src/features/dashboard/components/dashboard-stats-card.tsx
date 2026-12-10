import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface DashboardStatsCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  href: string;
  badge?: string;
  hasError?: boolean;
  tone?: "primary" | "emerald" | "amber" | "rose";
}

const TONE_MAP: Record<
  NonNullable<DashboardStatsCardProps["tone"]>,
  { iconBg: string; badge: string }
> = {
  primary: {
    iconBg: "bg-primary/10 text-primary",
    badge: "bg-primary/10 text-primary",
  },
  emerald: {
    iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  amber: {
    iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  },
  rose: {
    iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    badge: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  },
};

export function DashboardStatsCard({
  label,
  value,
  sublabel,
  icon: Icon,
  href,
  badge,
  hasError = false,
  tone = "primary",
}: DashboardStatsCardProps): React.JSX.Element {
  const classes = TONE_MAP[tone];

  return (
    <Link href={href} className="group block">
      <Card className="flex h-full flex-col justify-between gap-2.5 rounded-2xl border border-border bg-card p-3.5 shadow-2xs transition-colors hover:border-primary/40 hover:bg-muted/20 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className={cn("flex size-8 items-center justify-center rounded-xl", classes.iconBg)}>
            <Icon className="size-4" />
          </div>
          {badge ? (
            <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", classes.badge)}>
              {badge}
            </span>
          ) : null}
        </div>

        <div>
          <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
          <p className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-2xl">
            {hasError ? "—" : value}
          </p>
          {sublabel ? (
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
              {hasError ? "Gagal memuat data" : sublabel}
            </p>
          ) : null}
        </div>
      </Card>
    </Link>
  );
}
