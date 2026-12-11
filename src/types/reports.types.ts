import type { BookingStatus } from "@/types/domain.types";

export type ReportStatusFilter = BookingStatus | "";
export type ReportKind = "vehicles" | "marketing";

export interface ReportQuery {
  from: string;
  to: string;
  status: ReportStatusFilter;
  include_bookings: boolean;
  vehicle_id?: number;
  vehicle_type_id?: number;
  marketing_id?: number;
}

export interface ReportPeriod {
  from: string;
  to: string;
  date_basis: "start_date";
}

export interface VehicleReportBooking {
  id: number;
  booking_code: string;
  customer_name: string;
  customer_phone: string;
  marketing: { id: number | null; name: string | null };
  start_date: string;
  end_date: string;
  destination: string | null;
  pickup_point: string | null;
  status: BookingStatus;
  price: number;
  dp_amount: number;
  settlement_amount: number;
  paid_amount: number;
  remaining_amount: number;
  schedule_dates: string[];
}

export interface VehicleReportRow {
  vehicle: {
    id: number;
    code: string;
    name: string;
    plate_number: string;
    vehicle_type: { id: number | null; name: string | null };
    seat_capacity: number;
  };
  bookings: number;
  cancelled: number;
  booked_days: number;
  utilization_pct: number;
  gross_booking_value: number;
  dp_amount: number;
  settlement_amount: number;
  paid_amount: number;
  outstanding: number;
  driver_days: number;
  kondektur_days: number;
  bookings_detail?: VehicleReportBooking[];
}

export interface MarketingReportBooking {
  id: number;
  booking_code: string;
  customer_name: string;
  customer_phone: string;
  start_date: string;
  end_date: string;
  destination: string | null;
  pickup_point: string | null;
  status: BookingStatus;
  total_price: number;
  dp_amount: number;
  settlement_amount: number;
  paid_amount: number;
  remaining_amount: number;
  passenger_count: number;
  vehicles: {
    id: number | null;
    code: string | null;
    name: string | null;
    plate_number: string | null;
    price: number;
    dp_amount: number;
    settlement_amount: number;
  }[];
  facilities: { id: number; name: string }[];
}

export interface MarketingReportRow {
  marketing: { id: number | null; name: string | null };
  bookings: number;
  cancelled: number;
  gross_booking_value: number;
  dp_amount: number;
  settlement_amount: number;
  paid_amount: number;
  outstanding: number;
  average_booking_value: number;
  passengers: number;
  unique_customers: number;
  bookings_detail?: MarketingReportBooking[];
}

export interface VehicleReport {
  period: ReportPeriod;
  totals: {
    vehicles: number;
    bookings: number;
    cancelled: number;
    gross_booking_value: number;
    dp_amount: number;
    settlement_amount: number;
    paid_amount: number;
    outstanding: number;
  };
  rows: VehicleReportRow[];
}

export interface MarketingReport {
  period: ReportPeriod;
  totals: {
    bookings: number;
    cancelled: number;
    gross_booking_value: number;
    dp_amount: number;
    settlement_amount: number;
    paid_amount: number;
    outstanding: number;
    passengers: number;
  };
  rows: MarketingReportRow[];
}
