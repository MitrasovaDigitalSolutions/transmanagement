export type AnalyticsGranularity = "day" | "week" | "month";
export type AnalyticsDateBasis = "start_date" | "created_at";
export type AnalyticsBookingStatusFilter = "confirmed" | "cancelled";

export interface AnalyticsOverviewQuery {
  from?: string;
  to?: string;
  granularity?: AnalyticsGranularity;
  date_basis?: AnalyticsDateBasis;
  marketing_id?: number;
  vehicle_type_id?: number;
  status?: AnalyticsBookingStatusFilter;
}

export interface AnalyticsPeriod {
  from: string;
  to: string;
  granularity: AnalyticsGranularity;
  date_basis: AnalyticsDateBasis;
}

export interface AnalyticsKpi {
  bookings_total: number;
  bookings_confirmed: number;
  bookings_cancelled: number;
  gross_booking_value: number;
  revenue: number;
  outstanding: number;
  average_booking_value: number;
  passengers: number;
  fleet_utilization_pct: number;
}

export interface AnalyticsTrendPoint {
  period: string;
  bookings: number;
  cancelled: number;
  gross_booking_value: number;
  revenue: number;
  outstanding: number;
}

export interface AnalyticsMarketingRow {
  id: number;
  name: string | null;
  bookings: number;
  cancelled: number;
  gross_booking_value: number;
  revenue: number;
  outstanding: number;
  avg_booking_value: number;
}

export interface AnalyticsVehicleTypeRow {
  id: number;
  name: string;
  bookings: number;
  gross_booking_value: number;
  revenue: number;
}

export interface AnalyticsVehicleRow {
  id: number;
  code: string;
  name: string;
  vehicle_type: string | null;
  bookings: number;
  gross_booking_value: number;
  booked_days: number;
  utilization_pct: number;
}

export interface AnalyticsPaymentRow {
  status: "unpaid" | "dp_paid" | "paid";
  count: number;
  paid_amount: number;
  outstanding: number;
}

export interface AnalyticsDestinationRow {
  destination: string;
  bookings: number;
  gross_booking_value: number;
  revenue: number;
}

export interface AnalyticsFacilityRow {
  id: number;
  name: string;
  bookings: number;
}

export interface AnalyticsOverview {
  period: AnalyticsPeriod;
  kpi: AnalyticsKpi;
  trend: AnalyticsTrendPoint[];
  marketing: AnalyticsMarketingRow[];
  vehicle_types: AnalyticsVehicleTypeRow[];
  vehicles: AnalyticsVehicleRow[];
  payments: AnalyticsPaymentRow[];
  destinations: AnalyticsDestinationRow[];
  facilities: AnalyticsFacilityRow[];
}
