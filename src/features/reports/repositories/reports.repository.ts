import "server-only";
import { serverApi } from "@/lib/http/server-api";
import type {
  MarketingReport,
  ReportQuery,
  VehicleReport,
} from "@/types/reports.types";

export const reportsRepository = {
  vehicles(token: string, query: ReportQuery): Promise<VehicleReport> {
    return serverApi.get<VehicleReport>("/reports/vehicles", {
      token,
      query: {
        from: query.from,
        to: query.to,
        status: query.status || undefined,
        include_bookings: query.include_bookings,
        vehicle_id: query.vehicle_id,
        vehicle_type_id: query.vehicle_type_id,
      },
    });
  },

  marketing(token: string, query: ReportQuery): Promise<MarketingReport> {
    return serverApi.get<MarketingReport>("/reports/marketing", {
      token,
      query: {
        from: query.from,
        to: query.to,
        status: query.status || undefined,
        include_bookings: query.include_bookings,
        marketing_id: query.marketing_id,
      },
    });
  },
};
