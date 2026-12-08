"use client";

import { Pencil, Trash2 } from "lucide-react";
import { ExpiryBadge } from "@/components/domain/expiry-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Crew } from "@/types/domain.types";

interface CrewInfoCardProps {
  crew: Crew;
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function CrewInfoCard({
  crew,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
}: CrewInfoCardProps): React.JSX.Element {
  const hasSimData = Boolean(
    crew.sim_number ?? crew.sim_type ?? crew.sim_expires_at
  );

  return (
    <Card className="rounded-2xl border border-border bg-card p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={crew.status} />
          </div>
          <h2 className="text-lg font-extrabold text-foreground">{crew.name}</h2>
        </div>

        <div className="flex items-center gap-2">
          {canUpdate ? (
            <Button
              type="button"
              size="sm"
              onClick={onEdit}
              className="h-8 gap-1.5 rounded-lg text-xs"
            >
              <Pencil className="size-3.5" />
              <span>Edit</span>
            </Button>
          ) : null}
          {canDelete ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={onDelete}
              className="h-8 gap-1.5 rounded-lg text-xs"
            >
              <Trash2 className="size-3.5" />
              <span>Hapus</span>
            </Button>
          ) : null}
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">NIK</dt>
          <dd className="mt-0.5 font-mono font-bold text-foreground">
            {crew.nik ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Telepon / WA</dt>
          <dd className="mt-0.5 font-bold text-foreground">
            {crew.phone ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">SIM</dt>
          <dd className="mt-0.5 space-y-1">
            {hasSimData ? (
              <>
                <p className="font-mono font-bold text-foreground">
                  SIM {crew.sim_type ?? "—"} · {crew.sim_number ?? "—"}
                </p>
                <ExpiryBadge expiresAt={crew.sim_expires_at} />
              </>
            ) : (
              <span className="text-muted-foreground">Belum ada SIM</span>
            )}
          </dd>
        </div>
        <div className="sm:col-span-3">
          <dt className="text-muted-foreground">Alamat</dt>
          <dd className="mt-0.5 whitespace-pre-line text-foreground/90">
            {crew.address ?? "—"}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
