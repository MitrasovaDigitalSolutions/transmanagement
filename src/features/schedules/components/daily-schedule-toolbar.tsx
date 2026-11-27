"use client";

import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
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
}

const STATUS_OPTIONS: OptionItem[] = [
  { value: "", label: "Semua Status" },
  { value: "ready", label: "Siap" },
  { value: "in_use", label: "Bertugas" },
  { value: "maintenance", label: "Perawatan" },
  { value: "off", label: "Libur" },
];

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
}: DailyScheduleToolbarProps): React.JSX.Element {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-2xs sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Kemarin"
            onClick={() => {
              onDateChange(shiftDateOnly(date, -1));
            }}
            className="size-9 rounded-xl"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="w-48">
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
            className="size-9 rounded-xl"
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
            className="h-9 rounded-xl px-3 text-xs font-semibold"
          >
            Hari Ini
          </Button>
        </div>

        <Button
          render={<Link href="/schedules" />}
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 rounded-xl text-xs font-semibold"
        >
          <CalendarRange className="size-3.5" />
          <span>Tampilan Kalender</span>
        </Button>
      </div>

      <p className="text-xs font-bold text-foreground capitalize">
        {formatDateFullId(date)}
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              onSearchChange(e.target.value);
            }}
            placeholder="Cari kode, nama, atau plat..."
            className="h-9 w-full rounded-xl border border-border bg-muted/40 pr-8 pl-9 text-xs text-foreground outline-none focus:border-primary"
          />
          {search ? (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => {
                onSearchChange("");
              }}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        <InputOption
          size="sm"
          searchable={false}
          value={statusFilter}
          options={STATUS_OPTIONS}
          onValueChange={onStatusChange}
        />
        {typeOptions.length > 1 ? (
          <InputOption
            size="sm"
            searchable={false}
            value={typeFilter}
            options={typeOptions}
            onValueChange={onTypeChange}
          />
        ) : null}
      </div>
    </div>
  );
}
