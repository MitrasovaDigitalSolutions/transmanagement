import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type {
  AnalyticsOverview,
  AnalyticsOverviewQuery,
} from "@/types/analytics.types";

export async function getAnalyticsOverview(
  token: string,
  query: AnalyticsOverviewQuery = {}
): Promise<AnalyticsOverview> {
  return serverApi.get<AnalyticsOverview>("/analytics/overview", {
    token,
    query: {
      from: query.from,
      to: query.to,
      granularity: query.granularity,
      date_basis: query.date_basis,
      marketing_id: query.marketing_id,
      vehicle_type_id: query.vehicle_type_id,
      status: query.status,
    },
  });
}
