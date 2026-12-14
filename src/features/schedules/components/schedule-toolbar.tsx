"use client";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
  isFetching?: boolean;
  onResetFilters: () => void;
  canCreate: boolean;
  onQuickCreate: () => void;
}

function renderFilterPopover(params: {
  selectedVehicleId: string;
  vehicleOptions: OptionItem[];
  onVehicleChange: (val: string) => void;
  selectedTypeId: string;
  typeOptions: OptionItem[];
  onTypeChange: (val: string) => void;
}): React.JSX.Element {
  const filterCount =
    Number(Boolean(params.selectedVehicleId)) + Number(Boolean(params.selectedTypeId));

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 rounded-xl px-3 text-xs font-semibold" />
        }
      >
        <SlidersHorizontal className="size-3.5" />
        <span>Filter Armada</span>
        {filterCount > 0 ? (
          <span className="rounded-full bg-primary px-1.5 py-0 text-[10px] font-bold text-primary-foreground">
            {filterCount}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 space-y-3 p-3.5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold text-foreground">Unit Armada</p>
          <InputOption
            size="sm"
            value={params.selectedVehicleId}
            options={params.vehicleOptions}
            placeholder="Semua Kendaraan"
            searchPlaceholder="Cari kode / plat bus..."
            onValueChange={params.onVehicleChange}
          />
        </div>
        {params.typeOptions.length > 1 ? (
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-foreground">Tipe Armada</p>
            <InputOption
              size="sm"
              searchable={false}
              value={params.selectedTypeId}
              options={params.typeOptions}
              placeholder="Semua Tipe Armada"
              onValueChange={params.onTypeChange}
            />
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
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
  isFetching = false,
  onResetFilters,
  canCreate,
  onQuickCreate,
}: ScheduleToolbarProps): React.JSX.Element {
  return (
    <div className="space-y-2.5 rounded-2xl border border-border bg-card p-3 shadow-2xs sm:p-3.5">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full items-center gap-1.5 lg:w-auto">
          <Button type="button" variant="outline" size="icon-sm" aria-label="Bulan sebelumnya" onClick={() => { onMonthChange(shiftMonth(ym, -1)); }} className="size-9 shrink-0 rounded-xl sm:size-8">
            <ChevronLeft className="size-4" />
          </Button>
          <MonthYearPicker ym={ym} onSelectMonth={onMonthChange} />
          <Button type="button" variant="outline" size="icon-sm" aria-label="Bulan berikutnya" onClick={() => { onMonthChange(shiftMonth(ym, 1)); }} className="size-9 shrink-0 rounded-xl sm:size-8">
            <ChevronRight className="size-4" />
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => { onMonthChange(currentMonthJakarta()); }} className="ml-auto h-9 shrink-0 rounded-xl px-2.5 text-xs font-semibold sm:ml-0 sm:h-8">
            Hari Ini
          </Button>
          {isFetching ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
              <Loader2 className="size-3 animate-spin" />
              <span>Memuat...</span>
            </span>
          ) : null}
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
          <div className="inline-flex rounded-xl bg-muted p-0.5">
            {VIEW_MODES.map((mode) => (
              <button
                key={mode.value}
                type="button"
                onClick={() => { onViewModeChange(mode.value); }}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:py-1",
                  viewMode === mode.value ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <Button render={<Link href={`/schedules/daily?date=${selectedDateYmd}`} />} variant="outline" size="sm" className="h-9 gap-1.5 rounded-xl text-xs font-semibold sm:h-8">
            <CalendarDays className="size-3.5" />
            <span>Harian</span>
          </Button>

          {canCreate ? (
            <Button type="button" size="sm" onClick={onQuickCreate} className="h-9 flex-1 justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold sm:h-8 sm:flex-none">
              <Plus className="size-3.5" />
              <span>Buat Booking</span>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {renderFilterPopover({ selectedVehicleId, vehicleOptions, onVehicleChange, selectedTypeId, typeOptions, onTypeChange })}
        <ScheduleStatusFilterPills value={selectedStatus} onChange={onStatusChange} className="flex-1 lg:justify-end" />
        {hasActiveFilters ? (
          <Button type="button" variant="ghost" size="sm" onClick={onResetFilters} className="h-8 gap-1 rounded-full px-2.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground">
            <RotateCcw className="size-3" />
            <span>Reset</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
