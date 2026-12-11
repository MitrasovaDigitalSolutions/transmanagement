export function ReportMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}): React.JSX.Element {
  return (
    <div className="min-w-0">
      <p className="text-[9px] text-muted-foreground">{label}</p>
      <p className="truncate text-[11px] font-semibold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  );
}
