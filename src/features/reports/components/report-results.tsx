"use client";

import { MarketingReportResults } from "@/features/reports/components/marketing-report-results";
import { VehicleReportResults } from "@/features/reports/components/vehicle-report-results";
import type {
  MarketingReport,
  ReportKind,
  VehicleReport,
} from "@/types/reports.types";

interface ReportResultsProps {
  kind: ReportKind;
  vehicleData?: VehicleReport;
  marketingData?: MarketingReport;
  includeBookings: boolean;
}

export function ReportResults({
  kind,
  vehicleData,
  marketingData,
  includeBookings,
}: ReportResultsProps): React.JSX.Element | null {
  if (kind === "vehicles" && vehicleData) {
    return <VehicleReportResults report={vehicleData} includeBookings={includeBookings} />;
  }
  if (kind === "marketing" && marketingData) {
    return <MarketingReportResults report={marketingData} includeBookings={includeBookings} />;
  }
  return null;
}
