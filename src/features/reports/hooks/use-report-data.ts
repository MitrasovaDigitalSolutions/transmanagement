"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import type { OptionItem } from "@/components/ui/input-option";
import { fetchMarketingReportAction, fetchVehicleReportAction } from "@/features/reports/actions/reports.actions";
import type {
  MarketingReport,
  ReportKind,
  ReportQuery,
  VehicleReport,
} from "@/types/reports.types";

interface ReportDataState {
  vehicleData: VehicleReport | undefined;
  marketingData: MarketingReport | undefined;
  vehicleOptions: OptionItem[];
  typeOptions: OptionItem[];
  marketingOptions: OptionItem[];
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | undefined;
  retry: () => void;
}

function makeOptions(
  values: { value: number; label: string; description?: string }[],
  allLabel: string,
  selectedId?: number,
  selectedFallback?: string
): OptionItem[] {
  const options = [
    { value: "", label: allLabel },
    ...values.map((item) => ({
      value: String(item.value),
      label: item.label,
      description: item.description,
    })),
  ];
  if (
    selectedId &&
    !options.some((option) => option.value === String(selectedId))
  ) {
    options.push({
      value: String(selectedId),
      label: selectedFallback ?? `#${selectedId}`,
    });
  }
  return options;
}

export function useReportData(
  kind: ReportKind,
  filters: ReportQuery
): ReportDataState {
  const vehicleQuery = useQuery({
    queryKey: ["reports", "vehicles", filters],
    enabled: kind === "vehicles",
    queryFn: async () => {
      const result = await fetchVehicleReportAction(filters);
      if (!result.success) throw new Error(result.message);
      return result.data;
    },
  });
  const marketingQuery = useQuery({
    queryKey: ["reports", "marketing", filters],
    enabled: kind === "marketing",
    queryFn: async () => {
      const result = await fetchMarketingReportAction(filters);
      if (!result.success) throw new Error(result.message);
      return result.data;
    },
  });

  const vehicleData = vehicleQuery.data;
  const marketingData = marketingQuery.data;
  const vehicleOptions = useMemo(
    () =>
      makeOptions(
        vehicleData?.rows.map((row) => ({
          value: row.vehicle.id,
          label: row.vehicle.name,
          description: `${row.vehicle.code} · ${row.vehicle.plate_number}`,
        })) ?? [],
        "Semua armada",
        filters.vehicle_id,
        `Armada #${filters.vehicle_id}`
      ),
    [vehicleData, filters.vehicle_id]
  );
  const typeOptions = useMemo(
    () =>
      makeOptions(
        vehicleData?.rows.flatMap((row) =>
          row.vehicle.vehicle_type.id
            ? [{
                value: row.vehicle.vehicle_type.id,
                label:
                  row.vehicle.vehicle_type.name ??
                  `Tipe ${row.vehicle.vehicle_type.id}`,
              }]
            : []
        ) ?? [],
        "Semua tipe",
        filters.vehicle_type_id,
        `Tipe #${filters.vehicle_type_id}`
      ),
    [vehicleData, filters.vehicle_type_id]
  );
  const marketingOptions = useMemo(
    () =>
      makeOptions(
        marketingData?.rows.flatMap((row) =>
          row.marketing.id
            ? [{
                value: row.marketing.id,
                label: row.marketing.name ?? `Marketing ${row.marketing.id}`,
              }]
            : []
        ) ?? [],
        "Semua marketing",
        filters.marketing_id,
        `Marketing #${filters.marketing_id}`
      ),
    [marketingData, filters.marketing_id]
  );

  const isLoading =
    kind === "vehicles" ? vehicleQuery.isPending : marketingQuery.isPending;
  const isError =
    kind === "vehicles" ? vehicleQuery.isError : marketingQuery.isError;
  const errorMessage =
    kind === "vehicles"
      ? vehicleQuery.error?.message
      : marketingQuery.error?.message;
  const retry = (): void => {
    if (kind === "vehicles") void vehicleQuery.refetch();
    else void marketingQuery.refetch();
  };

  return {
    vehicleData,
    marketingData,
    vehicleOptions,
    typeOptions,
    marketingOptions,
    isLoading,
    isError,
    errorMessage,
    retry,
  };
}
