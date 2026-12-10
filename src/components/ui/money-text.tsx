import { cn } from "@/lib/utils";
import { formatRupiah } from "@/utils/format";

interface MoneyTextProps {
  amount: number;
  mutedZero?: boolean;
  className?: string;
}

export function MoneyText({
  amount,
  mutedZero = false,
  className,
}: MoneyTextProps): React.JSX.Element {
  return (
    <span
      className={cn(
        "font-mono tabular-nums",
        mutedZero && amount === 0 && "text-muted-foreground",
        className
      )}
    >
      {formatRupiah(amount)}
    </span>
  );
}
