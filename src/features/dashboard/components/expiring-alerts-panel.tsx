import { AlertTriangle, FileWarning, IdCard } from "lucide-react";
import Link from "next/link";
import { ExpiryBadge } from "@/components/domain/expiry-badge";
import { Card } from "@/components/ui/card";
import type {
  ExpiringDocumentItem,
  ExpiringSimItem,
} from "@/features/dashboard/repositories/dashboard.repository";

interface ExpiringAlertsPanelProps {
  documents: ExpiringDocumentItem[];
  sims: ExpiringSimItem[];
}

export function ExpiringAlertsPanel({
  documents,
  sims,
}: ExpiringAlertsPanelProps): React.JSX.Element {
  const totalAlerts = documents.length + sims.length;

  return (
    <Card className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">
              Peringatan Kedaluwarsa (&lt; 30 Hari)
            </h2>
            <p className="text-[11px] text-muted-foreground">
              SIM driver & dokumen armada (100 dokumen terbaru)
            </p>
          </div>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-foreground tabular-nums">
          {totalAlerts}
        </span>
      </div>

      {totalAlerts === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-6 text-center text-xs text-muted-foreground">
          Tidak ada SIM atau dokumen yang mendekati kedaluwarsa.
        </div>
      ) : (
        <div className="space-y-2.5">
          {sims.slice(0, 5).map((sim) => (
            <Link
              key={`sim-${sim.id}`}
              href={`/crews/${sim.id}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-3 transition-colors hover:border-primary/40"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <IdCard className="size-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-foreground">
                    SIM {sim.simType ?? ""} · {sim.name}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {sim.simNumber ?? "Nomor belum dicatat"}
                  </p>
                </div>
              </div>
              <ExpiryBadge expiresAt={sim.expiresAt} />
            </Link>
          ))}

          {documents.slice(0, 5).map((doc) => (
            <Link
              key={`doc-${doc.id}`}
              href={doc.ownerHref ?? "/media"}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-3 transition-colors hover:border-primary/40"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <FileWarning className="size-4 shrink-0 text-amber-500" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-foreground">
                    {doc.label}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {doc.ownerName}
                  </p>
                </div>
              </div>
              <ExpiryBadge expiresAt={doc.expiresAt} />
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}
