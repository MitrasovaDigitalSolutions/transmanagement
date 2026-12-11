"use server";

import { reportsRepository } from "@/features/reports/repositories/reports.repository";
import { withAuthAction } from "@/lib/actions/action-runner";
import type {
  MarketingReport,
  ReportQuery,
  VehicleReport,
} from "@/types/reports.types";
import type { ActionResult } from "@/types/http.types";

function isValidQuery(query: ReportQuery): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(query.from) &&
    /^\d{4}-\d{2}-\d{2}$/.test(query.to) &&
    query.to >= query.from &&
    ["", "confirmed", "cancelled"].includes(query.status)
  );
}

export async function fetchVehicleReportAction(
  query: ReportQuery
): Promise<ActionResult<VehicleReport>> {
  if (!isValidQuery(query)) {
    return { success: false, message: "Periode laporan tidak valid." };
  }
  return withAuthAction("analytics.view", async ({ accessToken }) => ({
    success: true,
    data: await reportsRepository.vehicles(accessToken, query),
    message: "Laporan armada berhasil dimuat.",
  }));
}

export async function fetchMarketingReportAction(
  query: ReportQuery
): Promise<ActionResult<MarketingReport>> {
  if (!isValidQuery(query)) {
    return { success: false, message: "Periode laporan tidak valid." };
  }
  return withAuthAction("analytics.view", async ({ accessToken }) => ({
    success: true,
    data: await reportsRepository.marketing(accessToken, query),
    message: "Laporan marketing berhasil dimuat.",
  }));
}
