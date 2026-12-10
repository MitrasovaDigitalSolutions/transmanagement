export type VehicleStatus = "active" | "inactive";
export type SimType = "A" | "B1" | "B2" | "C";
export type ScheduleStatus =
  | "ready"
  | "booked"
  | "in_use"
  | "maintenance"
  | "off";
export type BookingStatus = "confirmed" | "cancelled";
export type PaymentStatus = "unpaid" | "dp_paid" | "paid";
export type AttachmentCategory = "thumbnail" | "photo" | "document";

export interface VehicleType {
  id: number;
  name: string;
  description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface AttachmentOwner {
  type: "vehicle" | "crew";
  id: number;
  name: string | null;
}

export interface Attachment {
  id: number;
  category: AttachmentCategory;
  label: string | null;
  original_name: string;
  mime_type: string;
  size: number;
  expires_at: string | null;
  url: string;
  owner?: AttachmentOwner;
  created_at?: string;
  updated_at?: string;
}

export interface Vehicle {
  id: number;
  vehicle_type_id: number;
  code: string;
  name: string;
  plate_number: string;
  seat_capacity: number;
  year: number | null;
  status: VehicleStatus;
  notes: string | null;
  thumbnail_url: string | null;
  vehicle_type?: VehicleType;
  thumbnail?: Attachment | null;
  photos?: Attachment[];
  attachments?: Attachment[];
  created_at: string;
  updated_at: string;
}

export interface Crew {
  id: number;
  name: string;
  nik: string | null;
  phone: string | null;
  sim_number: string | null;
  sim_type: SimType | null;
  sim_expires_at: string | null;
  has_sim?: boolean;
  address: string | null;
  status: VehicleStatus;
  documents?: Attachment[];
  created_at: string;
  updated_at: string;
}

export interface ScheduleBookingSummary {
  id: number;
  status: BookingStatus;
  start_date: string;
  end_date: string;
}

export interface BookingCrewSummary {
  id: number;
  name: string;
}

export interface BookingVehicleSummary {
  id: number;
  code: string;
  name: string;
  plate_number: string;
  thumbnail_url: string | null;
}

export interface BookingVehicle {
  id: number;
  price?: number;
  dp_amount?: number;
  settlement_amount?: number;
  vehicle: BookingVehicleSummary;
  driver: BookingCrewSummary | null;
  kondektur: BookingCrewSummary | null;
}

export interface BookingSchedule {
  id: number;
  schedule_date: string;
  status: "booked";
}

export interface Facility {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface BookingFacilitySummary {
  id: number;
  name: string;
}

export interface Booking {
  id: number;
  booking_code?: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  customer_address: string | null;
  marketing: BookingCrewSummary | null;
  start_date: string;
  end_date: string;
  departure_time: string | null;
  destination: string | null;
  pickup_point?: string | null;
  passenger_count?: number | null;
  total_price: number;
  dp_amount: number;
  settlement_amount?: number;
  paid_amount?: number;
  remaining_amount: number;
  payment_status: PaymentStatus;
  status: BookingStatus;
  notes: string | null;
  vehicles: BookingVehicle[];
  facilities?: BookingFacilitySummary[];
  schedules: BookingSchedule[];
}

export interface Schedule {
  id: number;
  vehicle_id: number;
  booking_id?: number | null;
  booking_vehicle_id?: number | null;
  schedule_date: string;
  status: ScheduleStatus;
  departure_time: string | null;
  destination: string | null;
  driver_id: number | null;
  kondektur_id: number | null;
  notes: string | null;
  vehicle?: Vehicle;
  driver?: Crew | null;
  kondektur?: Crew | null;
  booking?: ScheduleBookingSummary | null;
  bookingDetail?: Booking;
  created_at: string;
  updated_at: string;
}

export interface DailyScheduleItem {
  vehicle: Vehicle;
  schedule: Schedule | null;
  status: ScheduleStatus;
  is_recorded: boolean;
}

export interface DailyScheduleMeta {
  date: string;
  total: number;
  ready: number;
  recorded: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  roles: string[];
  permissions?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export interface Role {
  id: number;
  name: string;
  permissions: string[];
}

export interface Permission {
  id: number;
  name: string;
}

export interface PublicScheduleCrew {
  id: number;
  name: string;
}

export interface PublicScheduleVehicleType {
  id: number;
  name: string;
}

export interface PublicScheduleVehicle {
  id: number;
  code: string;
  name: string;
  plate_number: string;
  seat_capacity: number;
  year?: number | null;
  vehicle_type: PublicScheduleVehicleType;
  thumbnail_url: string | null;
}

export interface PublicVehiclePhoto {
  id: number;
  url: string;
}

export interface PublicVehicle extends PublicScheduleVehicle {
  year: number | null;
  photos?: PublicVehiclePhoto[];
  gallery_urls?: string[];
}

export interface PublicScheduleItem {
  id: number;
  schedule_date: string;
  departure_time: string | null;
  destination: string | null;
  status: ScheduleStatus;
  vehicle: PublicScheduleVehicle;
  driver?: PublicScheduleCrew | null;
  kondektur?: PublicScheduleCrew | null;
}

export interface PublicScheduleMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  show_crew: boolean;
  date: string | null;
  from: string | null;
  to: string | null;
}

export interface PublicScheduleSetting {
  show_crew: boolean;
}

export interface CompanySetting {
  name: string | null;
  tagline?: string | null;
  logo_url: string | null;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_name?: string | null;
  office_address?: string | null;
}
