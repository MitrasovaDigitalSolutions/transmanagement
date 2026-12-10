"use client";

import { CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BookingBulkFloatingBarProps {
  selectedCount: number;
  onClear: () => void;
  onConfirmSettle: () => void;
}

export function BookingBulkFloatingBar({
  selectedCount,
  onClear,
  onConfirmSettle,
}: BookingBulkFloatingBarProps): React.JSX.Element | null {
  if (selectedCount <= 0) return null;

  return (
    <div
      role="region"
      aria-label="Aksi pelunasan massal"
      className="animate-in fade-in slide-in-from-bottom-3 fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[45] mx-auto flex max-w-lg items-center justify-between gap-2.5 rounded-2xl border border-emerald-500/40 bg-card/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md duration-150 sm:inset-x-6 lg:inset-x-auto lg:bottom-6 lg:left-1/2 lg:w-auto lg:min-w-[400px] lg:-translate-x-1/2"
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-extrabold text-white tabular-nums">
          {selectedCount}
        </span>
        <p className="truncate text-xs font-bold text-foreground">
          booking dipilih
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="h-8 gap-1 rounded-xl px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" />
          <span>Batal</span>
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onConfirmSettle}
          className="h-8 gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
        >
          <CheckCircle2 className="size-3.5" />
          <span>Tandai Lunas</span>
        </Button>
      </div>
    </div>
  );
}
