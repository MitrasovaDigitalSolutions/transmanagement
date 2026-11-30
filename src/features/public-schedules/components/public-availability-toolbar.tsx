"use client";

import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { getUpcomingWeekendRange } from "@/features/public-schedules/utils/public-schedule-helpers";
import { cn } from "@/lib/utils";
import { daysBetween, shiftDateOnly, todayJakarta } from "@/utils/date";

interface PublicAvailabilityToolbarProps {
  from: string;
  to: string;
  onRangeChange: (nextFrom: string, nextTo: string) => void;
  onSubmitSearch: () => void;
  typeId: string;
  onTypeChange: (val: string) => void;
  typeOptions: OptionItem[];
  vehicleId: string;
  onVehicleChange: (val: string) => void;
  vehicleOptions: OptionItem[];
  hasActiveFilters: boolean;
  isFetching: boolean;
  onResetFilters: () => void;
}

export function PublicAvailabilityToolbar({
  from,
  to,
  onRangeChange,
  onSubmitSearch,
  typeId,
  onTypeChange,
  typeOptions,
  vehicleId,
  onVehicleChange,
  vehicleOptions,
  hasActiveFilters,
  isFetching,
  onResetFilters,
}: PublicAvailabilityToolbarProps): React.JSX.Element {
  const today = todayJakarta();
  const tomorrow = shiftDateOnly(today, 1);
  const weekend = getUpcomingWeekendRange(today);
  const threeDayAnchor = from || today;
  const totalDays = from ? Math.max(1, daysBetween(from, to || from)) : 0;

  const quickRanges = [
    { label: "Hari Ini", start: today, end: today },
    { label: "Besok", start: tomorrow, end: tomorrow },
    { label: "Akhir Pekan", start: weekend.from, end: weekend.to },
    { label: "3 Hari", start: threeDayAnchor, end: shiftDateOnly(threeDayAnchor, 2) },
  ];

  const handleFromChange = (nextFrom: string): void => {
    if (!nextFrom) { onRangeChange("", ""); return; }
    onRangeChange(nextFrom, to && to >= nextFrom ? to : nextFrom);
  };

  const handleToChange = (nextTo: string): void => {
    if (!nextTo) { onRangeChange(from, ""); return; }
    onRangeChange(from && from <= nextTo ? from : nextTo, nextTo);
  };

  let buttonText = "Cek Ketersediaan Armada";
  if (isFetching) buttonText = "Memeriksa Ketersediaan...";
  else if (totalDays > 0) buttonText = `Cek Ketersediaan (${totalDays} Hari)`;

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmitSearch(); }}
      className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs sm:p-4"
    >
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <span className="block text-[11px] font-bold text-muted-foreground">
            Tanggal Mulai
          </span>
          <DatePicker
            size="md"
            clearable
            placeholder="Pilih mulai"
            value={from}
            onChange={handleFromChange}
          />
        </div>

        <div className="space-y-1">
          <span className="block text-[11px] font-bold text-muted-foreground">
            Tanggal Selesai
          </span>
          <DatePicker
            size="md"
            clearable
            placeholder="Pilih selesai"
            value={to}
            onChange={handleToChange}
          />
        </div>
      </div>

      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {quickRanges.map((item) => {
          const active = from === item.start && (to || from) === item.end;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => { onRangeChange(item.start, item.end); }}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {typeOptions.length > 1 ? (
          <InputOption
            size="md"
            searchable={false}
            value={typeId}
            options={typeOptions}
            onValueChange={onTypeChange}
          />
        ) : null}

        <InputOption
          size="md"
          value={vehicleId}
          options={vehicleOptions}
          placeholder="Semua Armada"
          searchPlaceholder="Cari nama, kode, atau plat..."
          onValueChange={onVehicleChange}
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          type="submit"
          disabled={!from || isFetching}
          className="h-11 w-full gap-2 rounded-xl text-sm font-bold sm:flex-1"
        >
          <Search className="size-4" />
          <span>{buttonText}</span>
        </Button>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={onResetFilters}
            className="h-10 w-full gap-1.5 rounded-xl text-xs font-semibold sm:h-11 sm:w-auto sm:px-4"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset</span>
          </Button>
        ) : null}
      </div>
    </form>
  );
}
