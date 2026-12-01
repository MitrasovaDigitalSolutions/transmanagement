import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  backHref?: string;
  backLabel?: string;
}

export function PageHeader({
  title,
  description,
  action,
  backHref,
  backLabel = "Kembali",
}: PageHeaderProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        {backHref ? (
          <Button
            render={<Link href={backHref} />}
            variant="outline"
            size="icon-sm"
            aria-label={backLabel}
            title={backLabel}
            className="mt-0.5 size-9 shrink-0 rounded-xl"
          >
            <ArrowLeft className="size-4" />
          </Button>
        ) : null}

        <div className="min-w-0">
          <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </div>

      {action ? (
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          {action}
        </div>
      ) : null}
    </div>
  );
}
