"use client";

import { AlertTriangle, Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateId, getExpiryState } from "@/utils/date";

interface ExpiryBadgeProps {
  expiresAt: string | null | undefined;
  showDate?: boolean;
  className?: string;
}

export function ExpiryBadge({
  expiresAt,
  showDate = true,
  className,
}: ExpiryBadgeProps): React.JSX.Element {
  const state = getExpiryState(expiresAt);

  if (!state) {
    return (
      <span className="text-xs text-muted-foreground">Tidak ada batas</span>
    );
  }

  const dateText = formatDateId(expiresAt);

  if (state === "expired") {
    return (
      <Badge variant="danger" className={className}>
        <AlertTriangle className="size-3" />
        <span>{showDate ? `Kedaluwarsa (${dateText})` : "Kedaluwarsa"}</span>
      </Badge>
    );
  }

  if (state === "soon") {
    return (
      <Badge variant="warning" className={className}>
        <Clock className="size-3" />
        <span>{showDate ? `Segera habis (${dateText})` : "Segera habis"}</span>
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className={className}>
      <ShieldCheck className="size-3 text-emerald-500" />
      <span>{showDate ? `Berlaku s.d. ${dateText}` : "Berlaku"}</span>
    </Badge>
  );
}
