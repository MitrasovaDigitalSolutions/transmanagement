export type VehicleStatus = "active" | "inactive";
export type CrewType = "driver" | "kondektur";
export type SimType = "A" | "B1" | "B2" | "C";
export type ScheduleStatus = "ready" | "in_use" | "maintenance" | "off";
export type AttachmentCategory = "thumbnail" | "document";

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
  attachments?: Attachment[];
  created_at: string;
  updated_at: string;
}

export interface Crew {
  id: number;
  name: string;
  type: CrewType;
  nik: string | null;
  phone: string | null;
  sim_number: string | null;
  sim_type: SimType | null;
  sim_expires_at: string | null;
  address: string | null;
  status: VehicleStatus;
  documents?: Attachment[];
  created_at: string;
  updated_at: string;
}

export interface Schedule {
  id: number;
  vehicle_id: number;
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

export interface PublicVehicle extends PublicScheduleVehicle {
  year: number | null;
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
  logo_url: string | null;
}
