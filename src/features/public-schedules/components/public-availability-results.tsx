"use client";

import { CalendarRange, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PublicAvailableVehicleCard } from "@/features/public-schedules/components/public-available-vehicle-card";
import { PublicUnavailableVehicleCard } from "@/features/public-schedules/components/public-unavailable-vehicle-card";
import type { UnavailableVehicleEntry } from "@/features/public-schedules/utils/public-schedule-helpers";
import type { PublicVehicle } from "@/types/domain.types";
import { formatDateId } from "@/utils/date";

interface PublicAvailabilityResultsProps {
  from: string;
  to: string;
  available: PublicVehicle[];
  unavailable: UnavailableVehicleEntry[];
  totalDays: number;
  showCrew: boolean;
  companyName: string;
  companyPhone: string | null;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  onInspectCalendar: (vehicleId: number) => void;
  onOpenGallery: (vehicle: PublicVehicle) => void;
  onSwitchToCalendar: () => void;
}

interface UnavailableSectionProps {
  unavailable: UnavailableVehicleEntry[];
  showUnavailable: boolean;
  showCrew: boolean;
  onToggle: () => void;
  onInspectCalendar: (vehicleId: number) => void;
}

function renderUnavailableSection({
  unavailable,
  showUnavailable,
  showCrew,
  onToggle,
  onInspectCalendar,
}: UnavailableSectionProps): React.JSX.Element | null {
  if (unavailable.length === 0) return null;
  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-rose-500" />
          <h2 className="text-xs font-extrabold tracking-wide text-foreground uppercase">
            Terbooking / Tidak Tersedia
          </h2>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground tabular-nums">
            {unavailable.length} unit
          </span>
        </div>

        <button
          type="button"
          onClick={onToggle}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <span>{showUnavailable ? "Sembunyikan" : "Tampilkan"}</span>
          {showUnavailable ? (
            <ChevronUp className="size-3.5" />
          ) : (
            <ChevronDown className="size-3.5" />
          )}
        </button>
      </div>

      {showUnavailable ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {unavailable.map((entry) => (
            <PublicUnavailableVehicleCard
              key={entry.vehicle.id}
              entry={entry}
              showCrew={showCrew}
              onInspectCalendar={onInspectCalendar}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function PublicAvailabilityResults({
  from,
  to,
  available,
  unavailable,
  totalDays,
  showCrew,
  companyName,
  companyPhone,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onInspectCalendar,
  onOpenGallery,
  onSwitchToCalendar,
}: PublicAvailabilityResultsProps): React.JSX.Element {
  const [showUnavailable, setShowUnavailable] = useState(true);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {[1, 2, 3, 4].map((idx) => (
          <Skeleton key={idx} className="h-36 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        message={errorMessage ?? "Gagal memeriksa ketersediaan armada."}
        onRetry={onRetry}
      />
    );
  }

  const rangeText =
    from === to
      ? formatDateId(from, "d MMMM yyyy")
      : `${formatDateId(from, "d MMM")} – ${formatDateId(to, "d MMM yyyy")}`;

  if (available.length === 0 && unavailable.length === 0) {
    return (
      <EmptyState
        icon={<CalendarRange className="size-6" />}
        title="Tidak ada armada yang cocok"
        description="Coba ubah filter tipe atau pilihan armada untuk melihat unit yang tersedia."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/35 px-3.5 py-2.5 text-xs">
        <p className="font-bold text-foreground">
          {rangeText}{" "}
          <span className="font-normal text-muted-foreground">
            ({totalDays} hari)
          </span>
        </p>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
            {available.length} tersedia
          </span>
          {unavailable.length > 0 ? (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground tabular-nums">
              {unavailable.length} terisi
            </span>
          ) : null}
        </div>
      </div>

      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" />
          <h2 className="text-xs font-extrabold tracking-wide text-foreground uppercase">
            Armada Tersedia
          </h2>
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
            {available.length} unit
          </span>
        </div>

        {available.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {available.map((vehicle) => (
              <PublicAvailableVehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                from={from}
                to={to}
                totalDays={totalDays}
                companyName={companyName}
                companyPhone={companyPhone}
                onInspectCalendar={onInspectCalendar}
                onOpenGallery={onOpenGallery}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<CalendarRange className="size-6" />}
            title="Semua armada terpilih sudah terisi"
            description="Belum ada unit yang kosong penuh pada rentang tanggal ini. Cek mode kalender untuk melihat tanggal terdekat yang tersedia."
            actionLabel="Buka Mode Kalender"
            onAction={onSwitchToCalendar}
          />
        )}
      </section>

      {renderUnavailableSection({
        unavailable,
        showUnavailable,
        showCrew,
        onToggle: () => { setShowUnavailable((prev) => !prev); },
        onInspectCalendar,
      })}
    </div>
  );
}
