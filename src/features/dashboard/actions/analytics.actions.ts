"use server";

import { getAnalyticsOverview } from "@/features/dashboard/repositories/analytics.repository";
import { withAuthAction } from "@/lib/actions/action-runner";
import type {
  AnalyticsOverview,
  AnalyticsOverviewQuery,
} from "@/types/analytics.types";
import type { ActionResult } from "@/types/http.types";

export async function fetchAnalyticsOverviewAction(
  query: AnalyticsOverviewQuery
): Promise<ActionResult<AnalyticsOverview>> {
  return withAuthAction("analytics.view", async ({ accessToken }) => {
    const data = await getAnalyticsOverview(accessToken, query);
    return {
      success: true,
      data,
      message: "Data analitik berhasil dimuat.",
    };
  });
}
