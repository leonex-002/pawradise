export type DbAnimalSpecies = "dog" | "cat" | "other";
export type DbAnimalStatus =
  | "pending"
  | "available"
  | "urgent"
  | "foster"
  | "reserved"
  | "adopted"
  | "rejected";
export type DbUserRole = "user" | "shelter" | "clinic" | "moderator" | "admin";

export interface DbRegionRow {
  id: string;
  name_az: string;
  center_lat: number;
  center_lng: number;
  is_demo: boolean;
}

export interface DbDistrictRow {
  id: string;
  region_id: string;
  name_az: string;
  approx_lat: number;
  approx_lng: number;
  is_demo: boolean;
}

export interface DbAnimalRow {
  id: string;
  slug: string;
  owner_id: string | null;
  owner_display_name: string;
  owner_role: string;
  name: string;
  species: DbAnimalSpecies;
  breed: string;
  age_months: number;
  age_label: string;
  gender: "male" | "female";
  size: "small" | "medium" | "large";
  region_id: string;
  district_id: string;
  approx_lat: number;
  approx_lng: number;
  status: DbAnimalStatus;
  description: string;
  rescue_story: string;
  traits: string[];
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface DbProfileRow {
  id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  region_id: string | null;
  show_phone_to_logged_in: boolean;
  show_email_to_logged_in: boolean;
  is_verified: boolean;
  is_blocked: boolean;
  created_at: string;
  updated_at: string;
}
