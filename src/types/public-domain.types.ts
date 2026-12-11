import type { ScheduleStatus } from "@/types/domain.types";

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
  phone?: string | null;
  admin_name?: string | null;
  admin_signature_url?: string | null;
  logo_url: string | null;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_name?: string | null;
  office_address?: string | null;
}
