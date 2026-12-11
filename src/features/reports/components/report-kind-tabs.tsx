"use client";

import { Bus, Users } from "lucide-react";
import type { ReportKind } from "@/types/reports.types";

interface ReportKindTabsProps {
  kind: ReportKind;
  onChange: (kind: ReportKind) => void;
}

export function ReportKindTabs({
  kind,
  onChange,
}: ReportKindTabsProps): React.JSX.Element {
  return (
    <div className="flex gap-1 rounded-xl border border-border bg-muted/40 p-1">
      {(["vehicles", "marketing"] as const).map((nextKind) => (
        <button
          key={nextKind}
          type="button"
          onClick={() => {
            onChange(nextKind);
          }}
          className={
            kind === nextKind
              ? "flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-card text-[11px] font-bold text-primary shadow-2xs"
              : "flex h-8 flex-1 items-center justify-center gap-1 rounded-lg text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
          }
        >
          {nextKind === "vehicles" ? (
            <Bus className="size-3.5" />
          ) : (
            <Users className="size-3.5" />
          )}
          {nextKind === "vehicles" ? "Armada" : "Marketing"}
        </button>
      ))}
    </div>
  );
}
