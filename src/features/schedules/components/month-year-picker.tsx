"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { formatMonthYearId } from "@/utils/date";

interface MonthYearPickerProps {
  ym: string;
  onSelectMonth: (nextYm: string) => void;
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function MonthYearPicker({
  ym,
  onSelectMonth,
}: MonthYearPickerProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const currentYear = Number(ym.slice(0, 4)) || 2026;
  const currentMonthIdx = Number(ym.slice(5, 7)) - 1;
  const [pickerYear, setPickerYear] = useState(currentYear);

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          setPickerYear(currentYear);
        }
        setOpen(nextOpen);
      }}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-lg px-3 text-xs font-bold capitalize"
          />
        }
      >
        <span>{formatMonthYearId(ym)}</span>
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => {
              setPickerYear((y) => y - 1);
            }}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-xs font-extrabold tabular-nums">
            {pickerYear}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => {
              setPickerYear((y) => y + 1);
            }}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {MONTH_NAMES.map((label, idx) => {
            const targetYm = `${pickerYear}-${String(idx + 1).padStart(2, "0")}`;
            const active =
              pickerYear === currentYear && idx === currentMonthIdx;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  onSelectMonth(targetYm);
                  setOpen(false);
                }}
                className={cn(
                  "rounded-lg py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
