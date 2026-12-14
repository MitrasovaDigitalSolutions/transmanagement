"use client";

import { ArrowRight, Bus, CircleCheck, Plus } from "lucide-react";
import { SmartImage } from "@/components/shared/smart-image";
import { cn } from "@/lib/utils";
import { toStorageProxyUrl } from "@/utils/media";

interface FleetAvailabilityCardProps {
  name: string;
  code?: string | null;
  plateNumber?: string | null;
  vehicleType?: string | null;
  seatCapacity: number;
  thumbnailUrl?: string | null;
  action?: "add" | "view";
  actionLabel?: string;
  onClick: () => void;
  className?: string;
}

export function FleetAvailabilityCard({
  name,
  code,
  plateNumber,
  vehicleType,
  seatCapacity,
  thumbnailUrl,
  action = "add",
  actionLabel,
  onClick,
  className,
}: FleetAvailabilityCardProps): React.JSX.Element {
  const thumbnail = toStorageProxyUrl(thumbnailUrl);
  const details = [code, plateNumber, vehicleType, `${seatCapacity} kursi`]
    .filter(Boolean)
    .join(" · ");

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        actionLabel ??
        `${action === "add" ? "Buat jadwal untuk" : "Lihat jadwal"} ${name}, ${details}`
      }
      className={cn(
        "group flex min-h-[68px] w-full items-center gap-3 rounded-2xl border border-border border-l-[3px] border-l-primary/40 bg-card px-3 py-2.5 text-left shadow-2xs transition-all hover:border-primary/50 hover:bg-primary/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.99]",
        className
      )}
    >
      <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-muted">
        {thumbnail ? (
          <SmartImage
            src={thumbnail}
            alt=""
            fill
            sizes="40px"
            className="object-cover"
            fallback={<Bus className="size-4 text-muted-foreground" />}
          />
        ) : (
          <Bus className="size-4 text-muted-foreground" />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" />
          <span className="truncate text-sm font-bold leading-tight text-foreground">
            {name}
          </span>
        </span>
        <span className="mt-1 block truncate pl-3 text-xs leading-tight text-muted-foreground">
          {details || `${seatCapacity} kursi`}
        </span>
      </span>

      <span className="flex shrink-0 items-center gap-2">
        <CircleCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
        <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          {action === "add" ? <Plus className="size-4" /> : <ArrowRight className="size-4" />}
        </span>
      </span>
    </button>
  );
}
