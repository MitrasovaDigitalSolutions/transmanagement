"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { SegmentedControl, type SegmentedOption } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { ReportKind, ReportQuery, ReportStatusFilter } from "@/types/reports.types";
import { DATE_PRESETS, type DatePresetKey } from "@/utils/date-presets";

interface ReportFilterBarProps {
  kind: ReportKind;
  filters: ReportQuery;
  activePreset: DatePresetKey | "custom";
  vehicleOptions: OptionItem[];
  typeOptions: OptionItem[];
  marketingOptions: OptionItem[];
  hasActiveSecondaryFilters: boolean;
  onSelectPreset: (preset: DatePresetKey) => void;
  onFiltersChange: (next: Partial<ReportQuery>) => void;
  onSelectId: (key: "vehicle_id" | "vehicle_type_id" | "marketing_id", value: string) => void;
  onReset: () => void;
}

const PRESET_OPTIONS: readonly SegmentedOption<DatePresetKey | "custom">[] =
  DATE_PRESETS.map((p) => ({ value: p.key, label: p.label }));

const STATUS_OPTIONS: readonly SegmentedOption<ReportStatusFilter>[] = [
  { value: "", label: "Semua" },
  { value: "confirmed", label: "Terkonfirmasi" },
  { value: "cancelled", label: "Dibatalkan" },
];

function countSecondaryFilters(filters: ReportQuery, kind: ReportKind): number {
  let count = 0;
  if (filters.status) count += 1;
  if (kind === "vehicles") {
    if (filters.vehicle_id) count += 1;
    if (filters.vehicle_type_id) count += 1;
  } else if (filters.marketing_id) {
    count += 1;
  }
  return count;
}

function renderDateRangeRow(params: {
  filters: ReportQuery;
  activePreset: DatePresetKey | "custom";
  mobileCount: number;
  mobileExpanded: boolean;
  onSelectPreset: (preset: DatePresetKey) => void;
  onFiltersChange: (next: Partial<ReportQuery>) => void;
  onToggleMobile: () => void;
}): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
      <SegmentedControl<DatePresetKey | "custom">
        options={PRESET_OPTIONS}
        value={params.activePreset}
        onValueChange={(next) => {
          if (next !== "custom") params.onSelectPreset(next);
        }}
        variant="primary"
        fullWidth
        ariaLabel="Preset periode laporan"
        className="lg:w-auto"
      />

      <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center">
        <DatePicker
          value={params.filters.from}
          clearable={false}
          size="sm"
          className="w-full sm:w-36"
          buttonClassName="h-8 bg-background px-2.5 text-[11px]"
          onChange={(from) => {
            if (from) {
              params.onFiltersChange({
                from,
                ...(params.filters.to && from > params.filters.to ? { to: from } : {}),
              });
            }
          }}
        />
        <DatePicker
          value={params.filters.to}
          clearable={false}
          size="sm"
          className="w-full sm:w-36"
          buttonClassName="h-8 bg-background px-2.5 text-[11px]"
          onChange={(to) => {
            if (to) {
              params.onFiltersChange({
                to,
                ...(params.filters.from && to < params.filters.from ? { from: to } : {}),
              });
            }
          }}
        />
        <Button
          type="button"
          variant={params.mobileExpanded ? "secondary" : "outline"}
          size="sm"
          onClick={params.onToggleMobile}
          className="col-span-2 h-8 gap-1.5 rounded-xl text-xs font-semibold md:hidden"
        >
          <SlidersHorizontal className="size-3.5" />
          <span>Filter Lanjutan</span>
          {params.mobileCount > 0 ? (
            <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground tabular-nums">
              {params.mobileCount}
            </span>
          ) : null}
        </Button>
      </div>
    </div>
  );
}

function renderSecondaryFilterRow(params: {
  kind: ReportKind;
  filters: ReportQuery;
  vehicleOptions: OptionItem[];
  typeOptions: OptionItem[];
  marketingOptions: OptionItem[];
  hasActiveSecondaryFilters: boolean;
  mobileExpanded: boolean;
  onFiltersChange: (next: Partial<ReportQuery>) => void;
  onSelectId: (key: "vehicle_id" | "vehicle_type_id" | "marketing_id", value: string) => void;
  onReset: () => void;
}): React.JSX.Element {
  return (
    <div
      className={cn(
        "flex-wrap items-center gap-1.5 border-t border-border/70 pt-2",
        params.mobileExpanded ? "flex" : "hidden md:flex"
      )}
    >
      <SegmentedControl<ReportStatusFilter>
        options={STATUS_OPTIONS}
        value={params.filters.status}
        onValueChange={(status) => { params.onFiltersChange({ status }); }}
        variant="card"
        size="sm"
        ariaLabel="Filter status booking"
        className="w-full shrink-0 sm:w-auto"
      />

      {params.kind === "vehicles" ? (
        <>
          <div className="w-full shrink-0 sm:w-44">
            <InputOption
              value={params.filters.vehicle_id ? String(params.filters.vehicle_id) : ""}
              onValueChange={(value) => { params.onSelectId("vehicle_id", value); }}
              options={params.vehicleOptions}
              placeholder="Semua armada"
              size="sm"
              className="h-8 text-[11px]"
            />
          </div>
          <div className="w-full shrink-0 sm:w-36">
            <InputOption
              value={params.filters.vehicle_type_id ? String(params.filters.vehicle_type_id) : ""}
              onValueChange={(value) => { params.onSelectId("vehicle_type_id", value); }}
              options={params.typeOptions}
              placeholder="Semua tipe"
              size="sm"
              className="h-8 text-[11px]"
            />
          </div>
        </>
      ) : (
        <div className="w-full shrink-0 sm:w-48">
          <InputOption
            value={params.filters.marketing_id ? String(params.filters.marketing_id) : ""}
            onValueChange={(value) => { params.onSelectId("marketing_id", value); }}
            options={params.marketingOptions}
            placeholder="Semua marketing"
            size="sm"
            className="h-8 text-[11px]"
          />
        </div>
      )}

      <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-border bg-muted/30 px-2.5 text-[11px] font-semibold text-foreground select-none">
        <Switch
          size="sm"
          checked={params.filters.include_bookings}
          onCheckedChange={(checked) => { params.onFiltersChange({ include_bookings: checked }); }}
        />
        <span>Muat detail trip</span>
      </label>

      {params.hasActiveSecondaryFilters ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={params.onReset}
          className="h-8 gap-1 rounded-xl px-2.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground sm:ml-auto"
        >
          <RotateCcw className="size-3" />
          <span>Reset</span>
        </Button>
      ) : null}
    </div>
  );
}

/** Compact report filter bar with inline date pickers, status control, and context dropdowns. */
export function ReportFilterBar({
  kind,
  filters,
  activePreset,
  vehicleOptions,
  typeOptions,
  marketingOptions,
  hasActiveSecondaryFilters,
  onSelectPreset,
  onFiltersChange,
  onSelectId,
  onReset,
}: ReportFilterBarProps): React.JSX.Element {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const mobileCount = countSecondaryFilters(filters, kind);

  return (
    <div className="space-y-2 rounded-2xl border border-border bg-card p-2.5 shadow-2xs sm:p-3">
      {renderDateRangeRow({
        filters,
        activePreset,
        mobileCount,
        mobileExpanded,
        onSelectPreset,
        onFiltersChange,
        onToggleMobile: () => { setMobileExpanded((prev) => !prev); },
      })}

      {renderSecondaryFilterRow({
        kind,
        filters,
        vehicleOptions,
        typeOptions,
        marketingOptions,
        hasActiveSecondaryFilters,
        mobileExpanded,
        onFiltersChange,
        onSelectId,
        onReset,
      })}
    </div>
  );
}
