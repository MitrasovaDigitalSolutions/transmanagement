"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import type { OptionItem } from "@/components/ui/input-option";
import {
  fetchMarketingReportAction,
  fetchVehicleReportAction,
} from "@/features/reports/actions/reports.actions";
import type {
  MarketingReport,
  MarketingReportRow,
  ReportKind,
  ReportQuery,
  VehicleReport,
  VehicleReportRow,
} from "@/types/reports.types";

interface ReportDataState {
  vehicleData: VehicleReport | undefined;
  marketingData: MarketingReport | undefined;
  vehicleOptions: OptionItem[];
  typeOptions: OptionItem[];
  marketingOptions: OptionItem[];
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage: string | undefined;
  retry: () => void;
}

interface RawOptionEntry {
  value: number;
  label: string;
  description?: string;
}

function mergeOptionMap(
  prev: ReadonlyMap<number, OptionItem>,
  entries: readonly RawOptionEntry[]
): Map<number, OptionItem> {
  const next = new Map(prev);
  let changed = false;
  for (const entry of entries) {
    const candidate: OptionItem = {
      value: String(entry.value),
      label: entry.label,
      description: entry.description,
    };
    const existing = next.get(entry.value);
    if (
      existing?.label !== candidate.label ||
      existing.description !== candidate.description
    ) {
      next.set(entry.value, candidate);
      changed = true;
    }
  }
  return changed ? next : new Map(prev);
}

function finalizeOptions(
  cached: ReadonlyMap<number, OptionItem>,
  allLabel: string,
  selectedId?: number,
  selectedFallback?: string
): OptionItem[] {
  const items = Array.from(cached.values()).sort((a, b) =>
    a.label.localeCompare(b.label, "id")
  );
  const options: OptionItem[] = [{ value: "", label: allLabel }, ...items];
  if (selectedId && !cached.has(selectedId)) {
    options.push({
      value: String(selectedId),
      label: selectedFallback ?? `#${selectedId}`,
    });
  }
  return options;
}

function extractVehicleEntries(rows: readonly VehicleReportRow[]): RawOptionEntry[] {
  return rows.map((row) => ({
    value: row.vehicle.id,
    label: row.vehicle.name,
    description: `${row.vehicle.code} · ${row.vehicle.plate_number}`,
  }));
}

function extractTypeEntries(rows: readonly VehicleReportRow[]): RawOptionEntry[] {
  const byId = new Map<number, RawOptionEntry>();
  for (const row of rows) {
    const typeId = row.vehicle.vehicle_type.id;
    if (typeId && !byId.has(typeId)) {
      byId.set(typeId, {
        value: typeId,
        label: row.vehicle.vehicle_type.name ?? `Tipe ${typeId}`,
      });
    }
  }
  return Array.from(byId.values());
}

function extractMarketingEntries(rows: readonly MarketingReportRow[]): RawOptionEntry[] {
  const byId = new Map<number, RawOptionEntry>();
  for (const row of rows) {
    const id = row.marketing.id;
    if (id && !byId.has(id)) {
      byId.set(id, {
        value: id,
        label: row.marketing.name ?? `Marketing ${id}`,
      });
    }
  }
  return Array.from(byId.values());
}

/** Fetches vehicle/marketing reports with deduplicated, preserved dropdown option caches. */
export function useReportData(
  kind: ReportKind,
  filters: ReportQuery
): ReportDataState {
  const [knownVehicles, setKnownVehicles] = useState<Map<number, OptionItem>>(() => new Map());
  const [knownTypes, setKnownTypes] = useState<Map<number, OptionItem>>(() => new Map());
  const [knownMarketings, setKnownMarketings] = useState<Map<number, OptionItem>>(() => new Map());

  const vehicleQuery = useQuery({
    queryKey: ["reports", "vehicles", filters],
    enabled: kind === "vehicles",
    placeholderData: (prev) => prev,
    queryFn: async () => {
      const result = await fetchVehicleReportAction(filters);
      if (!result.success) throw new Error(result.message);
      setKnownVehicles((prev) => mergeOptionMap(prev, extractVehicleEntries(result.data.rows)));
      setKnownTypes((prev) => mergeOptionMap(prev, extractTypeEntries(result.data.rows)));
      return result.data;
    },
  });

  const marketingQuery = useQuery({
    queryKey: ["reports", "marketing", filters],
    enabled: kind === "marketing",
    placeholderData: (prev) => prev,
    queryFn: async () => {
      const result = await fetchMarketingReportAction(filters);
      if (!result.success) throw new Error(result.message);
      setKnownMarketings((prev) => mergeOptionMap(prev, extractMarketingEntries(result.data.rows)));
      return result.data;
    },
  });

  const vehicleOptions = useMemo(
    () => finalizeOptions(knownVehicles, "Semua armada", filters.vehicle_id, `Armada #${filters.vehicle_id}`),
    [knownVehicles, filters.vehicle_id]
  );
  const typeOptions = useMemo(
    () => finalizeOptions(knownTypes, "Semua tipe", filters.vehicle_type_id, `Tipe #${filters.vehicle_type_id}`),
    [knownTypes, filters.vehicle_type_id]
  );
  const marketingOptions = useMemo(
    () => finalizeOptions(knownMarketings, "Semua marketing", filters.marketing_id, `Marketing #${filters.marketing_id}`),
    [knownMarketings, filters.marketing_id]
  );

  const activeQuery = kind === "vehicles" ? vehicleQuery : marketingQuery;

  return {
    vehicleData: vehicleQuery.data,
    marketingData: marketingQuery.data,
    vehicleOptions,
    typeOptions,
    marketingOptions,
    isLoading: activeQuery.isPending,
    isFetching: activeQuery.isFetching,
    isError: activeQuery.isError,
    errorMessage: activeQuery.error?.message,
    retry: () => {
      void activeQuery.refetch();
    },
  };
}
