"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

interface StickyActionBarProps {
  summary?: React.ReactNode;
  left?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}

export function StickyActionBar({
  summary,
  left,
  right,
  className,
}: StickyActionBarProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "shrink-0 border-t border-border bg-card/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-xs sm:px-5 sm:py-3",
        className
      )}
    >
      {summary ? <div className="mb-2.5">{summary}</div> : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">{left ?? <span />}</div>
        <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
          {right}
        </div>
      </div>
    </div>
  );
}
