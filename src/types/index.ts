import { Trip, RouteEntry, VesselType, Coordinates } from "@/components/dashboard/skipper/logbook/types";
import { UserFile } from "@/utils/fileUtils";
// Document interface definition
export interface UserDocument {
  id: string;
  name: string;
  url: string;
  type: string;
  uploaded_at: Date;
}
// Message interface definition
export interface Message {
  id: string;
  message: string;
  sender_id: string;
  receiver_id: string;
  created_at: Date;
  read: boolean;
}

export type UserPreferences = {
  is_smoker: boolean;
  allows_kids: boolean;
  allows_pets: boolean;
  lgbtq_friendly: boolean;
  has_visible_tattoos: boolean;
};

export interface User {
  // Core user fields
  id: string;
  email: string;
  name: string;
  role: "skipper" | "charter" | "admin";
  profile_complete?: boolean;
  birth_place?: string;

  referred_by?: string;
  created_at: Date;
  updated_at: Date;
  email_notifications: boolean;

  // Profile fields from skipper_info
  phone_number?: string;
  city_of_birth?: string;
  country_of_birth?: string;
  passport_id_number?: string;

  // Address information
  street_address?: string;
  city?: string;
  country_of_residence?: string;
  whatsapp_number?: string;

  // Skipper specific fields
  roles?: string[];
  work_locations?: string[];
  skipper_license?: string;
  vessel_experience?: string[];
  educational_certifications?: string;

  other_licenses?: string;
  references?: string;
  professional_bio?: string;
  years_experience?: string;
  previous_companies?: string;
  teaching_experience?: boolean;
  other_certifications?: string;
  other_relevant_certificates?: string[];

  // Identity and documentation
  BURA_ID?: string;
  has_insurance?: boolean;
  insurance_expiry?: Date;

  // Dates
  available_dates?: Date[];
  unavailable_dates?: Date[];

  // Preferences
  preferences?: UserPreferences;

  // Additional fields
  spoken_languages?: string[];
  booking_partners?: string[];
  education_level?: string;
  testimonials?: string;
  documents?: any;

  // Business information
  company_name?: string;
  tax_id?: string;
  vat_percentage?: string;
  iban?: string;
  swift?: string;
  bank_name?: string;

  // Charter specific fields
  oib?: string;
  phone_numbers?: string[];
  headquarters?: string;
  home_marina?: string;
  other_marinas?: string[];
  fleet_size?: number;
  verified?: boolean;
}

export interface Booking {
  id: string;
  skipper_id: string;
  charter_id: string;
  trip_id: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type { Trip, RouteEntry };
export { VesselType };
export type { Coordinates };
