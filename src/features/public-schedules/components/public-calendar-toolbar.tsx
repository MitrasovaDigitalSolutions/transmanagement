"use client";

import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import {
  currentMonthJakarta,
  formatMonthYearId,
  shiftMonth,
} from "@/utils/date";

interface PublicCalendarToolbarProps {
  ym: string;
  onMonthChange: (nextYm: string) => void;
  typeId: string;
  onTypeChange: (val: string) => void;
  typeOptions: OptionItem[];
  vehicleId: string;
  onVehicleChange: (val: string) => void;
  vehicleOptions: OptionItem[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function PublicCalendarToolbar({
  ym,
  onMonthChange,
  typeId,
  onTypeChange,
  typeOptions,
  vehicleId,
  onVehicleChange,
  vehicleOptions,
  hasActiveFilters,
  onResetFilters,
}: PublicCalendarToolbarProps): React.JSX.Element {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Bulan sebelumnya"
            onClick={() => { onMonthChange(shiftMonth(ym, -1)); }}
            className="size-9 rounded-xl sm:size-8 sm:rounded-lg"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-32 text-center text-sm font-extrabold text-foreground capitalize sm:min-w-36">
            {formatMonthYearId(ym)}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Bulan berikutnya"
            onClick={() => { onMonthChange(shiftMonth(ym, 1)); }}
            className="size-9 rounded-xl sm:size-8 sm:rounded-lg"
          >
            <ChevronRight className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => { onMonthChange(currentMonthJakarta()); }}
            className="h-9 rounded-xl px-3 text-xs font-semibold sm:h-8 sm:rounded-lg sm:px-2.5"
          >
            Bulan Ini
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-emerald-500" />
            Tersedia
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-amber-500" />
            Sebagian Terisi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-rose-500" />
            Penuh / Terbooking
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-2.5">
        {typeOptions.length > 1 ? (
          <div className="w-full sm:w-48">
            <InputOption
              size="sm"
              searchable={false}
              value={typeId}
              options={typeOptions}
              onValueChange={onTypeChange}
            />
          </div>
        ) : null}

        <div className="w-full sm:w-64">
          <InputOption
            size="sm"
            value={vehicleId}
            options={vehicleOptions}
            placeholder="Semua Armada"
            searchPlaceholder="Cari nama, kode, atau plat..."
            onValueChange={onVehicleChange}
          />
        </div>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            <span>Reset</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
