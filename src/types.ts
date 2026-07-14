import { UserRole } from "./contexts/AuthContext";

export interface UserPreferences {
  is_smoker: boolean;
  allows_kids: boolean;
  allows_pets: boolean;
  lgbtq_friendly: boolean;
  has_visible_tattoos: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  created_at?: string | Date;
  updated_at?: string | Date;
  avatar?: string;
  location?: string;
  referred_by?: string;
  phone_number?: string;
  birth_city?: string;
  birth_country?: string;
  passport_id_number?: string;
  roles?: string[];
  work_locations?: string[];
  skipper_license?: string;
  available_dates?: Date[];
  spoken_languages?: string[];
  education_level?: string;
  preferences?: UserPreferences;
  years_experience?: string;
  previous_companies?: string;
  teaching_experience?: boolean;
  certificates?: string[];
  professional_bio?: string;
  references?: string;
  logbook_file?: string;
  testimonial_file?: string;
  BURA_ID?: string;
}
