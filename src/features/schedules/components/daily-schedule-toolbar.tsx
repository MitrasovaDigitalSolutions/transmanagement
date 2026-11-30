"use client";

import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Plus,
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
  canCreate: boolean;
  onQuickCreate: () => void;
}

export function DailyScheduleToolbar(
  props: DailyScheduleToolbarProps
): React.JSX.Element {
  const {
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
    canCreate,
    onQuickCreate,
  } = props;

  return (
    <div className="space-y-2.5 rounded-2xl border border-border bg-card p-3 shadow-2xs sm:p-3.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full items-center gap-1.5 sm:w-auto">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Kemarin"
            onClick={() => { onDateChange(shiftDateOnly(date, -1)); }}
            className="size-9 shrink-0 rounded-lg sm:size-8"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
            <DatePicker size="sm" clearable={false} value={date} onChange={onDateChange} />
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Besok"
            onClick={() => { onDateChange(shiftDateOnly(date, 1)); }}
            className="size-9 shrink-0 rounded-lg sm:size-8"
          >
            <ChevronRight className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => { onDateChange(todayJakarta()); }}
            className="h-9 shrink-0 rounded-lg px-2.5 text-xs font-semibold sm:h-8"
          >
            Hari Ini
          </Button>
          <span className="hidden pl-1 text-xs font-semibold text-muted-foreground capitalize lg:inline">
            {formatDateFullId(date)}
          </span>
        </div>

        <div
          className={
            canCreate
              ? "grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center"
              : "flex w-full sm:w-auto"
          }
        >
          <Button
            render={<Link href={`/schedules?month=${date.slice(0, 7)}`} />}
            variant="outline"
            size="sm"
            className="h-9 w-full justify-center gap-1.5 rounded-lg text-xs font-semibold sm:h-8 sm:w-auto"
          >
            <CalendarRange className="size-3.5" />
            <span>Kalender</span>
          </Button>
          {canCreate ? (
            <Button
              type="button"
              size="sm"
              onClick={onQuickCreate}
              className="h-9 w-full justify-center gap-1.5 rounded-lg text-xs font-semibold sm:h-8 sm:w-auto"
            >
              <Plus className="size-3.5" />
              <span>Tambah Jadwal</span>
            </Button>
          ) : null}
        </div>
      </div>

      <DailyDateStrip date={date} onDateChange={onDateChange} />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full min-w-0 flex-1 sm:min-w-[200px] sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => { onSearchChange(e.target.value); }}
            placeholder="Cari bus, plat, tujuan, atau awak..."
            className="h-9 w-full rounded-xl border border-border bg-muted/40 pr-8 pl-8 text-xs text-foreground outline-none focus:border-primary sm:h-8"
          />
          {search ? (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => { onSearchChange(""); }}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        {typeOptions.length > 1 ? (
          <div className="w-full sm:w-44">
            <InputOption size="sm" searchable={false} value={typeFilter} options={typeOptions} onValueChange={onTypeChange} />
          </div>
        ) : null}

        <ScheduleStatusFilterPills value={statusFilter} onChange={onStatusChange} className="flex-1 lg:justify-end" />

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
