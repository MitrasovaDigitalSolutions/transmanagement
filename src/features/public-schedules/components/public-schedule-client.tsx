"use client";

import { Bus, CalendarDays, CalendarSearch, ExternalLink } from "lucide-react";
import { PublicAvailabilityResults } from "@/features/public-schedules/components/public-availability-results";
import { PublicAvailabilityToolbar } from "@/features/public-schedules/components/public-availability-toolbar";
import { PublicCalendarTabPanel } from "@/features/public-schedules/components/public-calendar-tab-panel";
import { PublicFleetPreview } from "@/features/public-schedules/components/public-fleet-preview";
import {
  type PublicViewTab,
  usePublicSchedule,
} from "@/features/public-schedules/hooks/use-public-schedule";
import { cn } from "@/lib/utils";
import type {
  PublicScheduleItem,
  PublicScheduleMeta,
  PublicVehicle,
} from "@/types/domain.types";

interface PublicScheduleClientProps {
  initialTab: PublicViewTab;
  initialFrom: string;
  initialTo: string;
  initialYm: string;
  initialVehicleId: string;
  initialTypeId: string;
  initialVehicles: PublicVehicle[];
  initialSchedules: {
    data: PublicScheduleItem[];
    meta: PublicScheduleMeta;
  } | null;
  isEmbed?: boolean;
}

const MODE_TABS: {
  key: PublicViewTab;
  label: string;
  icon: typeof CalendarSearch;
}[] = [
  { key: "availability", label: "Cek Ketersediaan", icon: CalendarSearch },
  { key: "calendar", label: "Mode Kalender", icon: CalendarDays },
];

export function PublicScheduleClient({
  initialTab,
  initialFrom,
  initialTo,
  initialYm,
  initialVehicleId,
  initialTypeId,
  initialVehicles,
  initialSchedules,
  isEmbed = false,
}: PublicScheduleClientProps): React.JSX.Element {
  const vm = usePublicSchedule({
    initialTab,
    initialFrom,
    initialTo,
    initialYm,
    initialVehicleId,
    initialTypeId,
    initialVehicles,
    initialSchedules,
    isEmbed,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid w-full grid-cols-2 rounded-2xl border border-border bg-muted/60 p-1 sm:inline-flex sm:w-auto">
          {MODE_TABS.map((item) => {
            const Icon = item.icon;
            const active = vm.tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => { vm.handleTabChange(item.key); }}
                className={cn(
                  "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors sm:h-9",
                  active
                    ? "bg-card text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-3.5 text-primary" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {isEmbed ? (
          <a
            href={vm.fullViewUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-end gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <Bus className="size-3.5" />
            <span>Buka Layar Penuh</span>
            <ExternalLink className="size-3" />
          </a>
        ) : null}
      </div>

      {vm.tab === "availability" ? (
        <div className="space-y-4">
          <PublicAvailabilityToolbar
            from={vm.from}
            to={vm.to}
            onRangeChange={vm.handleRangeChange}
            onSubmitSearch={vm.handleSubmitSearch}
            typeId={vm.typeId}
            onTypeChange={vm.handleTypeChange}
            typeOptions={vm.typeOptions}
            vehicleId={vm.vehicleId}
            onVehicleChange={vm.handleVehicleChange}
            vehicleOptions={vm.vehicleOptions}
            hasActiveFilters={vm.hasActiveFilters}
            isFetching={vm.isFetching}
            onResetFilters={vm.handleResetFilters}
          />

          {vm.submittedRange && vm.availability ? (
            <PublicAvailabilityResults
              from={vm.submittedRange.from}
              to={vm.submittedRange.to}
              available={vm.availability.available}
              unavailable={vm.availability.unavailable}
              totalDays={vm.availability.totalDays}
              showCrew={vm.showCrew}
              isLoading={vm.isLoading}
              isError={vm.isError}
              errorMessage={vm.errorMessage}
              onRetry={vm.refetch}
              onInspectCalendar={vm.handleInspectCalendar}
              onSwitchToCalendar={() => { vm.handleTabChange("calendar"); }}
            />
          ) : (
            <PublicFleetPreview
              vehicles={vm.filteredVehicles}
              selectedVehicleId={vm.vehicleId}
              onSelectVehicle={(id) => {
                vm.handleVehicleChange(String(id));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onInspectCalendar={vm.handleInspectCalendar}
            />
          )}
        </div>
      ) : (
        <PublicCalendarTabPanel vm={vm} />
      )}
    </div>
  );
}
