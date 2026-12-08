"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type * as React from "react";

export type StatusBadgeVariant =
  | "default"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "sky"
  | "purple"
  | "outline";

interface StatusConfig {
  variant: StatusBadgeVariant;
  label?: string;
  dotColor: string;
  pulse?: boolean;
}

const STATUS_MAP: Record<string, StatusConfig> = {
  active: { variant: "success", label: "Aktif", dotColor: "bg-emerald-500", pulse: true },
  aktif: { variant: "success", label: "Aktif", dotColor: "bg-emerald-500", pulse: true },
  inactive: { variant: "secondary", label: "Nonaktif", dotColor: "bg-slate-400" },
  nonaktif: { variant: "secondary", label: "Nonaktif", dotColor: "bg-slate-400" },
  ready: { variant: "success", label: "Siap", dotColor: "bg-emerald-500" },
  booked: { variant: "info", label: "Terbooking", dotColor: "bg-blue-500", pulse: true },
  in_use: { variant: "info", label: "Bertugas", dotColor: "bg-blue-500", pulse: true },
  maintenance: { variant: "warning", label: "Perawatan", dotColor: "bg-amber-500" },
  off: { variant: "secondary", label: "Libur", dotColor: "bg-slate-400" },
  confirmed: { variant: "info", label: "Terkonfirmasi", dotColor: "bg-blue-500" },
  cancelled: { variant: "danger", label: "Dibatalkan", dotColor: "bg-rose-500" },
  unpaid: { variant: "danger", label: "Belum Bayar", dotColor: "bg-rose-500" },
  dp_paid: { variant: "warning", label: "DP", dotColor: "bg-amber-500" },
  paid: { variant: "success", label: "Lunas", dotColor: "bg-emerald-500" },
  driver: { variant: "info", label: "Driver", dotColor: "bg-blue-500" },
  kondektur: { variant: "purple", label: "Kondektur", dotColor: "bg-indigo-500" },
  superadmin: { variant: "purple", label: "Superadmin", dotColor: "bg-indigo-500" },
  admin: { variant: "info", label: "Admin", dotColor: "bg-blue-500" },
  crew: { variant: "secondary", label: "Crew", dotColor: "bg-muted/600" },
};

interface StatusBadgeProps {
  status?: string | null;
  label?: string;
  showDot?: boolean;
  pulse?: boolean;
  variant?: StatusBadgeVariant;
  icon?: React.ReactNode;
  className?: string;
}

export function StatusBadge({
  status,
  label,
  showDot = true,
  pulse,
  variant,
  icon,
  className,
}: StatusBadgeProps): React.JSX.Element {
  const normalized = (status ?? "").toLowerCase().trim();
  const mapped = STATUS_MAP[normalized] as StatusConfig | undefined;

  const resolvedVariant = variant ?? mapped?.variant ?? "secondary";
  const resolvedLabel =
    label ??
    mapped?.label ??
    (status && status.trim().length > 0 ? status : "—");
  const dotColor = mapped?.dotColor ?? "bg-slate-400";
  const shouldPulse = pulse ?? mapped?.pulse ?? false;

  return (
    <Badge
      variant={resolvedVariant}
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      {showDot ? (
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            dotColor,
            shouldPulse && "animate-pulse"
          )}
        />
      ) : null}
      {icon}
      <span>{resolvedLabel}</span>
    </Badge>
  );
}
