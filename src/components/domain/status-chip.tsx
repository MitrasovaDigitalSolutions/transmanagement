"use client";

import {
  AlertTriangle,
  Ban,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  PauseCircle,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type SemanticStatusKey =
  | "ready"
  | "booked"
  | "in_use"
  | "maintenance"
  | "off"
  | "confirmed"
  | "cancelled"
  | "unpaid"
  | "dp_paid"
  | "paid"
  | "warning"
  | "active"
  | "inactive";

interface StatusChipMeta {
  label: string;
  icon: LucideIcon;
  classes: string;
}

const CHIP_META: Record<SemanticStatusKey, StatusChipMeta> = {
  booked: {
    label: "Terbooking",
    icon: CalendarCheck2,
    classes:
      "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  in_use: {
    label: "Bertugas",
    icon: Truck,
    classes:
      "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  ready: {
    label: "Siap",
    icon: CheckCircle2,
    classes:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  maintenance: {
    label: "Perawatan",
    icon: Wrench,
    classes:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  off: {
    label: "Libur",
    icon: PauseCircle,
    classes: "border-border bg-muted text-muted-foreground",
  },
  confirmed: {
    label: "Terkonfirmasi",
    icon: CheckCircle2,
    classes:
      "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  cancelled: {
    label: "Dibatalkan",
    icon: Ban,
    classes:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  unpaid: {
    label: "Belum Bayar",
    icon: AlertTriangle,
    classes:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  dp_paid: {
    label: "DP",
    icon: Clock,
    classes:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  paid: {
    label: "Lunas",
    icon: CheckCircle2,
    classes:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  warning: {
    label: "Perlu Cek",
    icon: AlertTriangle,
    classes:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  active: {
    label: "Aktif",
    icon: CheckCircle2,
    classes:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  inactive: {
    label: "Nonaktif",
    icon: PauseCircle,
    classes: "border-border bg-muted text-muted-foreground",
  },
};

interface StatusChipProps {
  status: SemanticStatusKey;
  label?: string;
  size?: "xs" | "sm";
  className?: string;
}

export function StatusChip({
  status,
  label,
  size = "sm",
  className,
}: StatusChipProps): React.JSX.Element {
  const meta = CHIP_META[status];
  const Icon = meta.icon;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border font-semibold whitespace-nowrap",
        size === "xs"
          ? "px-2 py-0.5 text-[10px]"
          : "px-2.5 py-0.5 text-[11px]",
        meta.classes,
        className
      )}
    >
      <Icon className={size === "xs" ? "size-2.5" : "size-3"} />
      <span>{label ?? meta.label}</span>
    </span>
  );
}
