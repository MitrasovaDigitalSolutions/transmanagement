"use client";

import { Bus, Download, Loader2, Users } from "lucide-react";
import { useState } from "react";
import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";
import { SegmentedControl, type SegmentedOption } from "@/components/ui/segmented-control";
import { ReportFilterBar } from "@/features/reports/components/report-filter-bar";
import { ReportResults } from "@/features/reports/components/report-results";
import { ReportSkeleton } from "@/features/reports/components/report-skeleton";
import { useReportData } from "@/features/reports/hooks/use-report-data";
import {
  buildMarketingReportCsv,
  buildVehicleReportCsv,
  downloadCsvFile,
  formatReportDateRange,
} from "@/features/reports/utils/report-format";
import type { ReportKind, ReportQuery } from "@/types/reports.types";
import { buildDatePresetRange, type DatePresetKey } from "@/utils/date-presets";

interface ReportsClientProps {
  initialFrom: string;
  initialTo: string;
}

const KIND_OPTIONS: readonly SegmentedOption<ReportKind>[] = [
  { value: "vehicles", label: "Armada", icon: Bus },
  { value: "marketing", label: "Marketing", icon: Users },
];

function renderReportsHeader(params: {
  from: string;
  to: string;
  kind: ReportKind;
  isFetching: boolean;
  isLoading: boolean;
  canExport: boolean;
  onChangeKind: (nextKind: ReportKind) => void;
  onExportCsv: () => void;
}): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="truncate text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
            Laporan Operasional
          </h1>
          {params.isFetching && !params.isLoading ? (
            <Loader2 className="size-3.5 shrink-0 animate-spin text-primary" />
          ) : null}
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {formatReportDateRange(params.from, params.to)} · Berdasarkan tanggal perjalanan
        </p>
      </div>

      <div className="flex items-center gap-2">
        <SegmentedControl<ReportKind>
          options={KIND_OPTIONS}
          value={params.kind}
          onValueChange={params.onChangeKind}
          variant="card"
          size="md"
          ariaLabel="Jenis laporan"
          className="flex-1 sm:flex-none"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!params.canExport}
          onClick={params.onExportCsv}
          className="h-9 shrink-0 gap-1.5 rounded-xl px-3 text-xs font-semibold"
        >
          <Download className="size-3.5" />
          <span>Export CSV</span>
        </Button>
      </div>
    </div>
  );
}

/** Unified Operational Reports hub with single header, CSV export, quick presets, and charts. */
export function ReportsClient({
  initialFrom,
  initialTo,
}: ReportsClientProps): React.JSX.Element {
  const [kind, setKind] = useState<ReportKind>("vehicles");
  const [preset, setPreset] = useState<DatePresetKey | "custom">("this_month");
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
    isFetching,
    isError,
    errorMessage,
    retry,
  } = useReportData(kind, filters);

  const updateFilters = (nextFilters: Partial<ReportQuery>): void => {
    if (nextFilters.from !== undefined || nextFilters.to !== undefined) {
      setPreset("custom");
    }
    setFilters((previous) => ({ ...previous, ...nextFilters }));
  };

  const handleSelectPreset = (nextPreset: DatePresetKey): void => {
    const range = buildDatePresetRange(nextPreset);
    setPreset(nextPreset);
    setFilters((previous) => ({ ...previous, from: range.from, to: range.to }));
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

  const resetSecondaryFilters = (): void => {
    setFilters((previous) => ({
      ...previous,
      status: "",
      vehicle_id: undefined,
      vehicle_type_id: undefined,
      marketing_id: undefined,
    }));
  };

  const hasActiveSecondaryFilters =
    filters.status !== "" ||
    filters.vehicle_id !== undefined ||
    filters.vehicle_type_id !== undefined ||
    filters.marketing_id !== undefined;

  const canExport =
    !isLoading &&
    !isError &&
    ((kind === "vehicles" && Boolean(vehicleData?.rows.length)) ||
      (kind === "marketing" && Boolean(marketingData?.rows.length)));

  const handleExportCsv = (): void => {
    if (kind === "vehicles" && vehicleData) {
      downloadCsvFile(
        `laporan-armada-${filters.from}-${filters.to}.csv`,
        buildVehicleReportCsv(vehicleData)
      );
      return;
    }
    if (kind === "marketing" && marketingData) {
      downloadCsvFile(
        `laporan-marketing-${filters.from}-${filters.to}.csv`,
        buildMarketingReportCsv(marketingData)
      );
    }
  };

  return (
    <div className="space-y-4">
      {renderReportsHeader({
        from: filters.from,
        to: filters.to,
        kind,
        isFetching,
        isLoading,
        canExport,
        onChangeKind: changeKind,
        onExportCsv: handleExportCsv,
      })}

      <ReportFilterBar
        kind={kind}
        filters={filters}
        activePreset={preset}
        vehicleOptions={vehicleOptions}
        typeOptions={typeOptions}
        marketingOptions={marketingOptions}
        hasActiveSecondaryFilters={hasActiveSecondaryFilters}
        onSelectPreset={handleSelectPreset}
        onFiltersChange={updateFilters}
        onSelectId={selectNumberFilter}
        onReset={resetSecondaryFilters}
      />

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
          includeBookings={filters.include_bookings}
        />
      ) : null}
    </div>
  );
}
