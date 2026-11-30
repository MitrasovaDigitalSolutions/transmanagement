"use client";

import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { DailyDateStrip } from "@/features/schedules/components/daily-date-strip";
import { ScheduleStatusFilterPills } from "@/features/schedules/components/schedule-status-filter-pills";
import { formatDateFullId, shiftDateOnly, todayJakarta } from "@/utils/date";

interface DailyScheduleToolbarProps {
  date: string;
  onDateChange: (nextDate: string) => void;
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusChange: (val: string) => void;
  typeFilter: string;
  onTypeChange: (val: string) => void;
  typeOptions: OptionItem[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function DailyScheduleToolbar({
  date,
  onDateChange,
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  typeFilter,
  onTypeChange,
  typeOptions,
  hasActiveFilters,
  onResetFilters,
}: DailyScheduleToolbarProps): React.JSX.Element {
  return (
    <div className="space-y-2.5 rounded-2xl border border-border bg-card p-3 shadow-2xs sm:p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Kemarin"
            onClick={() => {
              onDateChange(shiftDateOnly(date, -1));
            }}
            className="size-8 rounded-lg"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="w-44 sm:w-48">
            <DatePicker
              size="sm"
              clearable={false}
              value={date}
              onChange={onDateChange}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Besok"
            onClick={() => {
              onDateChange(shiftDateOnly(date, 1));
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
              onDateChange(todayJakarta());
            }}
            className="h-8 rounded-lg px-2.5 text-xs font-semibold"
          >
            Hari Ini
          </Button>
          <span className="hidden pl-1 text-xs font-semibold text-muted-foreground capitalize lg:inline">
            {formatDateFullId(date)}
          </span>
        </div>

        <Button
          render={<Link href={`/schedules?month=${date.slice(0, 7)}`} />}
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 rounded-lg text-xs font-semibold"
        >
          <CalendarRange className="size-3.5" />
          <span>Kalender</span>
        </Button>
      </div>

      <DailyDateStrip date={date} onDateChange={onDateChange} />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              onSearchChange(e.target.value);
            }}
            placeholder="Cari bus, plat, tujuan, atau awak..."
            className="h-8 w-full rounded-xl border border-border bg-muted/40 pr-8 pl-8 text-xs text-foreground outline-none focus:border-primary"
          />
          {search ? (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => {
                onSearchChange("");
              }}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        {typeOptions.length > 1 ? (
          <div className="w-full sm:w-44">
            <InputOption
              size="sm"
              searchable={false}
              value={typeFilter}
              options={typeOptions}
              onValueChange={onTypeChange}
            />
          </div>
        ) : null}

        <ScheduleStatusFilterPills
          value={statusFilter}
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
