"use client";

import { ChevronRight, Phone, Users } from "lucide-react";
import Link from "next/link";
import { CrewTypeBadge } from "@/components/domain/crew-type-badge";
import { ExpiryBadge } from "@/components/domain/expiry-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import type { Crew } from "@/types/domain.types";
import { getExpiryState } from "@/utils/date";

interface CrewCardListProps {
  crews: Crew[];
}

export function CrewCardList({ crews }: CrewCardListProps): React.JSX.Element {
  if (crews.length === 0) {
    return (
      <EmptyState
        icon={<Users className="size-6" />}
        title="Belum ada data crew"
        description="Tidak ada driver atau kondektur yang cocok dengan filter."
      />
    );
  }

  return (
    <div className="space-y-3">
      {crews.map((crew) => {
        const simState =
          crew.type === "driver" ? getExpiryState(crew.sim_expires_at) : null;
        return (
          <Link
            key={crew.id}
            href={`/crews/${crew.id}`}
            className={cn(
              "flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs transition-colors active:bg-muted/60",
              simState === "expired" && "border-l-4 border-l-rose-500",
              simState === "soon" && "border-l-4 border-l-amber-500"
            )}
          >
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="truncate text-sm font-bold text-foreground">
                  {crew.name}
                </span>
                <CrewTypeBadge type={crew.type} />
                <StatusBadge status={crew.status} />
              </div>

              {crew.phone ? (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Phone className="size-3.5" />
                  <span>{crew.phone}</span>
                </p>
              ) : null}

              {crew.type === "driver" ? (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span className="font-mono text-[11px] font-semibold text-foreground/90">
                    SIM {crew.sim_type ?? "—"} · {crew.sim_number ?? "—"}
                  </span>
                  <ExpiryBadge expiresAt={crew.sim_expires_at} />
                </div>
              ) : null}
            </div>

            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        );
      })}
    </div>
  );
}
