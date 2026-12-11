"use client";

import { InputOption, type OptionItem } from "@/components/ui/input-option";
import type { ReportKind, ReportQuery } from "@/types/reports.types";

interface ReportFiltersProps {
  kind: ReportKind;
  filters: ReportQuery;
  vehicleOptions: OptionItem[];
  typeOptions: OptionItem[];
  marketingOptions: OptionItem[];
  onFiltersChange: (filters: Partial<ReportQuery>) => void;
  onSelectId: (
    key: "vehicle_id" | "vehicle_type_id" | "marketing_id",
    value: string
  ) => void;
}

export function ReportFilters({
  kind,
  filters,
  vehicleOptions,
  typeOptions,
  marketingOptions,
  onFiltersChange,
  onSelectId,
}: ReportFiltersProps): React.JSX.Element {
  return (
    <section className="space-y-2 rounded-xl border border-border bg-card p-2.5 shadow-2xs sm:p-3">
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        <label className="space-y-0.5 text-[10px] font-semibold text-muted-foreground">
          Dari
          <input
            type="date"
            value={filters.from}
            max={filters.to}
            onChange={(event) => {
              onFiltersChange({ from: event.target.value });
            }}
            className="h-8 w-full rounded-lg border border-border bg-background px-2 text-[11px] text-foreground"
          />
        </label>
        <label className="space-y-0.5 text-[10px] font-semibold text-muted-foreground">
          Sampai
          <input
            type="date"
            value={filters.to}
            min={filters.from}
            onChange={(event) => {
              onFiltersChange({ to: event.target.value });
            }}
            className="h-8 w-full rounded-lg border border-border bg-background px-2 text-[11px] text-foreground"
          />
        </label>
        <label className="space-y-0.5 text-[10px] font-semibold text-muted-foreground">
          Status booking
          <InputOption
            value={filters.status}
            onValueChange={(value) => {
              onFiltersChange({ status: value as ReportQuery["status"] });
            }}
            options={[
              { value: "", label: "Semua status" },
              { value: "confirmed", label: "Terkonfirmasi" },
              { value: "cancelled", label: "Dibatalkan" },
            ]}
            size="sm"
          />
        </label>
        <label className="flex min-h-8 items-center gap-1.5 self-end rounded-lg border border-border px-2 py-1.5 text-[10px] font-medium text-foreground">
          <input
            type="checkbox"
            checked={filters.include_bookings}
            onChange={(event) => {
              onFiltersChange({ include_bookings: event.target.checked });
            }}
            className="size-4 accent-primary"
          />
          Detail booking
        </label>
      </div>

      {kind === "vehicles" ? (
        <div className="grid grid-cols-2 gap-1.5">
          <label className="space-y-0.5 text-[10px] font-semibold text-muted-foreground">
            Armada
            <InputOption
              value={filters.vehicle_id ? String(filters.vehicle_id) : ""}
              onValueChange={(value) => {
                onSelectId("vehicle_id", value);
              }}
              options={vehicleOptions}
              placeholder="Semua armada"
              size="sm"
            />
          </label>
          <label className="space-y-0.5 text-[10px] font-semibold text-muted-foreground">
            Tipe armada
            <InputOption
              value={
                filters.vehicle_type_id
                  ? String(filters.vehicle_type_id)
                  : ""
              }
              onValueChange={(value) => {
                onSelectId("vehicle_type_id", value);
              }}
              options={typeOptions}
              placeholder="Semua tipe"
              size="sm"
            />
          </label>
        </div>
      ) : (
        <label className="block space-y-0.5 text-[10px] font-semibold text-muted-foreground sm:max-w-sm">
          Marketing
          <InputOption
            value={filters.marketing_id ? String(filters.marketing_id) : ""}
            onValueChange={(value) => {
              onSelectId("marketing_id", value);
            }}
            options={marketingOptions}
            placeholder="Semua marketing"
            size="sm"
          />
        </label>
      )}
    </section>
  );
}
