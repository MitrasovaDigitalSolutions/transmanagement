"use client";

import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { ErrorState } from "@/components/feedback/error-state";
import { ReportFilters } from "@/features/reports/components/report-filters";
import { ReportKindTabs } from "@/features/reports/components/report-kind-tabs";
import { ReportResults } from "@/features/reports/components/report-results";
import { ReportSkeleton } from "@/features/reports/components/report-skeleton";
import { useReportData } from "@/features/reports/hooks/use-report-data";
import type { ReportKind, ReportQuery } from "@/types/reports.types";

interface ReportsClientProps {
  initialFrom: string;
  initialTo: string;
}

export function ReportsClient({
  initialFrom,
  initialTo,
}: ReportsClientProps): React.JSX.Element {
  const [kind, setKind] = useState<ReportKind>("vehicles");
  const [filters, setFilters] = useState<ReportQuery>({
    from: initialFrom,
    to: initialTo,
    status: "",
    include_bookings: true,
  });

  const {
    vehicleData,
    marketingData,
    vehicleOptions,
    typeOptions,
    marketingOptions,
    isLoading,
    isError,
    errorMessage,
    retry,
  } = useReportData(kind, filters);

  const updateFilters = (nextFilters: Partial<ReportQuery>): void => {
    setFilters((previous) => ({ ...previous, ...nextFilters }));
  };
  const selectNumberFilter = (
    key: "vehicle_id" | "vehicle_type_id" | "marketing_id",
    value: string
  ): void => {
    setFilters((previous) => ({
      ...previous,
      [key]: value ? Number(value) : undefined,
    }));
  };
  const changeKind = (nextKind: ReportKind): void => {
    setKind(nextKind);
    setFilters((previous) => ({
      ...previous,
      vehicle_id: undefined,
      vehicle_type_id: undefined,
      marketing_id: undefined,
    }));
  };

  return (
    <div className="space-y-3">
      <ReportKindTabs kind={kind} onChange={changeKind} />

      <ReportFilters
        kind={kind}
        filters={filters}
        vehicleOptions={vehicleOptions}
        typeOptions={typeOptions}
        marketingOptions={marketingOptions}
        onFiltersChange={updateFilters}
        onSelectId={selectNumberFilter}
      />

      <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
        <CalendarDays className="size-3" />
        {filters.from}–{filters.to} · berdasarkan tanggal perjalanan
      </p>

      {isLoading ? <ReportSkeleton /> : null}
      {isError ? (
        <ErrorState
          message={errorMessage ?? "Gagal memuat laporan."}
          onRetry={retry}
        />
      ) : null}

      {!isLoading && !isError ? (
        <ReportResults
          kind={kind}
          vehicleData={vehicleData}
          marketingData={marketingData}
        />
      ) : null}
    </div>
  );
}
