import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Gagal Memuat Data",
  message = "Terjadi gangguan saat menghubungi server. Silakan coba lagi.",
  onRetry,
  className,
}: ErrorStateProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-50/60 p-8 text-center dark:bg-rose-950/30",
        className
      )}
    >
      <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-300">
        <AlertCircle className="size-5" />
      </div>
      <h3 className="text-sm font-bold text-foreground">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-muted-foreground">{message}</p>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-4 gap-1.5 rounded-xl text-xs"
        >
          <RefreshCw className="size-3.5" />
          <span>Coba Lagi</span>
        </Button>
      ) : null}
    </div>
  );
}
