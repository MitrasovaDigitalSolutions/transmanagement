import type { LucideIcon } from "lucide-react";

export function ReportSummaryCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}): React.JSX.Element {
  return (
    <div className="rounded-xl border border-border bg-card p-2.5 shadow-2xs sm:p-3">
      <div className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
        <Icon className="size-3 text-primary" />
        {label}
      </div>
      <p className="mt-1 truncate text-xs font-extrabold tabular-nums text-foreground sm:text-sm">
        {value}
      </p>
    </div>
  );
}
