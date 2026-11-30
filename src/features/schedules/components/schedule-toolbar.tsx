"use client";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { MonthYearPicker } from "@/features/schedules/components/month-year-picker";
import { ScheduleStatusFilterPills } from "@/features/schedules/components/schedule-status-filter-pills";
import { cn } from "@/lib/utils";
import { currentMonthJakarta, shiftMonth } from "@/utils/date";

export type CalendarViewMode = "month" | "agenda";

const VIEW_MODES: { value: CalendarViewMode; label: string }[] = [
  { value: "month", label: "Bulan" },
  { value: "agenda", label: "Agenda" },
];

interface ScheduleToolbarProps {
  ym: string;
  selectedDateYmd: string;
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
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  canCreate: boolean;
  onQuickCreate: () => void;
}

export function ScheduleToolbar({
  ym,
  selectedDateYmd,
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
  hasActiveFilters,
  onResetFilters,
  canCreate,
  onQuickCreate,
}: ScheduleToolbarProps): React.JSX.Element {
  return (
    <div className="space-y-2.5 rounded-2xl border border-border bg-card p-3 shadow-2xs sm:p-3.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full items-center gap-1.5 sm:w-auto">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Bulan sebelumnya"
            onClick={() => { onMonthChange(shiftMonth(ym, -1)); }}
            className="size-9 shrink-0 rounded-lg sm:size-8"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <MonthYearPicker ym={ym} onSelectMonth={onMonthChange} />
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Bulan berikutnya"
            onClick={() => { onMonthChange(shiftMonth(ym, 1)); }}
            className="size-9 shrink-0 rounded-lg sm:size-8"
          >
            <ChevronRight className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => { onMonthChange(currentMonthJakarta()); }}
            className="ml-auto h-9 shrink-0 rounded-lg px-2.5 text-xs font-semibold sm:ml-0 sm:h-8"
          >
            Hari Ini
          </Button>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="inline-flex rounded-xl bg-muted p-0.5">
            {VIEW_MODES.map((mode) => (
              <button
                key={mode.value}
                type="button"
                onClick={() => { onViewModeChange(mode.value); }}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:py-1",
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
            render={<Link href={`/schedules/daily?date=${selectedDateYmd}`} />}
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-lg text-xs font-semibold sm:h-8"
          >
            <CalendarDays className="size-3.5" />
            <span>Harian</span>
          </Button>

          {canCreate ? (
            <Button
              type="button"
              size="sm"
              onClick={onQuickCreate}
              className="h-9 flex-1 justify-center gap-1.5 rounded-lg text-xs font-semibold sm:h-8 sm:flex-none"
            >
              <Plus className="size-3.5" />
              <span>Tambah Jadwal</span>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-52">
          <InputOption
            size="sm"
            value={selectedVehicleId}
            options={vehicleOptions}
            placeholder="Semua Kendaraan"
            searchPlaceholder="Cari kode / plat bus..."
            onValueChange={onVehicleChange}
          />
        </div>
        {typeOptions.length > 1 ? (
          <div className="w-full sm:w-44">
            <InputOption
              size="sm"
              searchable={false}
              value={selectedTypeId}
              options={typeOptions}
              placeholder="Semua Tipe Armada"
              onValueChange={onTypeChange}
            />
          </div>
        ) : null}
        <ScheduleStatusFilterPills
          value={selectedStatus}
          onChange={onStatusChange}
          className="flex-1 lg:justify-end"
        />
        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="h-7 shrink-0 gap-1 rounded-full px-2.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            <span>Reset</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
