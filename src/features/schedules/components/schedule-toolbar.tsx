"use client";

import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { MonthYearPicker } from "@/features/schedules/components/month-year-picker";
import { ScheduleStatusLegend } from "@/features/schedules/components/schedule-status-legend";
import { cn } from "@/lib/utils";
import { currentMonthJakarta, shiftMonth } from "@/utils/date";

export type CalendarViewMode = "month" | "agenda";

interface ScheduleToolbarProps {
  ym: string;
  onMonthChange: (nextYm: string) => void;
  viewMode: CalendarViewMode;
  onViewModeChange: (mode: CalendarViewMode) => void;
  selectedVehicleId: string;
  onVehicleChange: (val: string) => void;
  vehicleOptions: OptionItem[];
  selectedTypeId: string;
  onTypeChange: (val: string) => void;
  typeOptions: OptionItem[];
  selectedStatus: string;
  onStatusChange: (val: string) => void;
  canCreate: boolean;
  onQuickCreate: () => void;
}

const STATUS_FILTER_OPTIONS: OptionItem[] = [
  { value: "", label: "Semua Status" },
  { value: "in_use", label: "Bertugas (Booking)" },
  { value: "ready", label: "Siap" },
  { value: "maintenance", label: "Perawatan" },
  { value: "off", label: "Libur / Perpal" },
];

export function ScheduleToolbar({
  ym,
  onMonthChange,
  viewMode,
  onViewModeChange,
  selectedVehicleId,
  onVehicleChange,
  vehicleOptions,
  selectedTypeId,
  onTypeChange,
  typeOptions,
  selectedStatus,
  onStatusChange,
  canCreate,
  onQuickCreate,
}: ScheduleToolbarProps): React.JSX.Element {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Bulan sebelumnya"
            onClick={() => {
              onMonthChange(shiftMonth(ym, -1));
            }}
            className="size-8 rounded-lg"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <MonthYearPicker ym={ym} onSelectMonth={onMonthChange} />
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Bulan berikutnya"
            onClick={() => {
              onMonthChange(shiftMonth(ym, 1));
            }}
            className="size-8 rounded-lg"
          >
            <ChevronRight className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onMonthChange(currentMonthJakarta());
            }}
            className="h-8 rounded-lg px-2.5 text-xs font-semibold"
          >
            Hari Ini
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-muted p-0.5">
            {[
              { value: "month" as const, label: "Bulan" },
              { value: "agenda" as const, label: "Agenda" },
            ].map((mode) => (
              <button
                key={mode.value}
                type="button"
                onClick={() => {
                  onViewModeChange(mode.value);
                }}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-colors",
                  viewMode === mode.value
                    ? "bg-card text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <Button
            render={<Link href="/schedules/daily" />}
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-lg text-xs font-semibold"
          >
            <CalendarDays className="size-3.5" />
            <span>Harian</span>
          </Button>

          {canCreate ? (
            <Button
              type="button"
              size="sm"
              onClick={onQuickCreate}
              className="h-8 gap-1.5 rounded-lg text-xs font-semibold"
            >
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">Tambah Jadwal</span>
              <span className="sm:hidden">Jadwal</span>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <InputOption
          size="sm"
          value={selectedVehicleId}
          options={vehicleOptions}
          placeholder="Semua Kendaraan"
          searchPlaceholder="Cari kode / plat bus..."
          onValueChange={onVehicleChange}
        />
        {typeOptions.length > 1 ? (
          <InputOption
            size="sm"
            searchable={false}
            value={selectedTypeId}
            options={typeOptions}
            placeholder="Semua Tipe Armada"
            onValueChange={onTypeChange}
          />
        ) : null}
        <InputOption
          size="sm"
          searchable={false}
          value={selectedStatus}
          options={STATUS_FILTER_OPTIONS}
          placeholder="Semua Status"
          onValueChange={onStatusChange}
        />
      </div>

      <ScheduleStatusLegend />
    </div>
  );
}
