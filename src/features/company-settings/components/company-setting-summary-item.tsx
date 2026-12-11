interface CompanySettingSummaryItemProps {
  label: string;
  value: string | null | undefined;
}

export function CompanySettingSummaryItem({
  label,
  value,
}: CompanySettingSummaryItemProps): React.JSX.Element {
  const trimmedValue = value?.trim();

  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words text-xs font-semibold text-foreground">
        {trimmedValue && trimmedValue.length > 0
          ? trimmedValue
          : "Belum diatur"}
      </dd>
    </div>
  );
}
