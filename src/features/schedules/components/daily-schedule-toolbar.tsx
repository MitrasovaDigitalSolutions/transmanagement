"use client";

import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DailyDateStrip } from "@/features/schedules/components/daily-date-strip";
import { ScheduleStatusFilterPills } from "@/features/schedules/components/schedule-status-filter-pills";
import { shiftDateOnly, todayJakarta } from "@/utils/date";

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
  isFetching?: boolean;
  onResetFilters: () => void;
  canCreate: boolean;
  onQuickCreate: () => void;
}

function renderTypeFilterPopover(
  typeFilter: string,
  typeOptions: OptionItem[],
  onTypeChange: (val: string) => void
): React.JSX.Element | null {
  if (typeOptions.length <= 1) return null;
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button type="button" variant="outline" size="sm" className="h-9 gap-1.5 rounded-xl px-3 text-xs font-semibold sm:h-8" />
        }
      >
        <SlidersHorizontal className="size-3.5" />
        <span>Tipe Bus</span>
        {typeFilter ? <span className="size-2 rounded-full bg-primary" /> : null}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 space-y-2 p-3">
        <p className="text-[11px] font-bold text-foreground">Filter Tipe Armada</p>
        <InputOption
          size="sm"
          searchable={false}
          value={typeFilter}
          options={typeOptions}
          placeholder="Semua Tipe Armada"
          onValueChange={onTypeChange}
        />
      </PopoverContent>
    </Popover>
  );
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
  isFetching = false,
  onResetFilters,
  canCreate,
  onQuickCreate,
}: DailyScheduleToolbarProps): React.JSX.Element {
  const ym = date.slice(0, 7);

  return (
    <div className="space-y-2.5 rounded-2xl border border-border bg-card p-3 shadow-2xs sm:p-3.5">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" variant="outline" size="icon-sm" aria-label="Hari sebelumnya" onClick={() => { onDateChange(shiftDateOnly(date, -1)); }} className="size-9 shrink-0 rounded-xl sm:size-8">
            <ChevronLeft className="size-4" />
          </Button>
          <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
            <DatePicker
              value={date}
              onChange={(nextDate) => { if (nextDate) onDateChange(nextDate); }}
              clearable={false}
              size="sm"
              buttonClassName="h-9 sm:h-8 rounded-xl"
            />
          </div>
          <Button type="button" variant="outline" size="icon-sm" aria-label="Hari berikutnya" onClick={() => { onDateChange(shiftDateOnly(date, 1)); }} className="size-9 shrink-0 rounded-xl sm:size-8">
            <ChevronRight className="size-4" />
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => { onDateChange(todayJakarta()); }} className="h-9 rounded-xl px-2.5 text-xs font-semibold sm:h-8">
            Hari Ini
          </Button>
          {isFetching ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
              <Loader2 className="size-3 animate-spin" />
              <span>Memuat...</span>
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button render={<Link href={`/schedules?ym=${ym}`} />} variant="outline" size="sm" className="h-9 gap-1.5 rounded-xl px-3 text-xs font-semibold sm:h-8">
            <CalendarRange className="size-3.5" />
            <span>Kalender</span>
          </Button>
          {canCreate ? (
            <Button type="button" size="sm" onClick={onQuickCreate} className="h-9 flex-1 gap-1.5 rounded-xl px-3.5 text-xs font-semibold sm:h-8 sm:flex-none">
              <Plus className="size-3.5" />
              <span>Buat Booking</span>
            </Button>
          ) : null}
        </div>
      </div>

      <DailyDateStrip date={date} onDateChange={onDateChange} />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => { onSearchChange(e.target.value); }}
            placeholder="Cari bus, tujuan, atau driver..."
            className="h-9 rounded-xl pl-8 text-xs sm:h-8"
          />
        </div>

        {renderTypeFilterPopover(typeFilter, typeOptions, onTypeChange)}

        <ScheduleStatusFilterPills value={statusFilter} onChange={onStatusChange} className="w-full lg:w-auto lg:flex-1 lg:justify-end" />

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
