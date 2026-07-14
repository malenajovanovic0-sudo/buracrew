// @ts-nocheck
import { supabase } from "@/integrations/supabase/client";
import { User } from "@/types";

interface UserPreferences {
  is_smoker: boolean;
  allows_kids: boolean;
  allows_pets: boolean;
  lgbtq_friendly: boolean;
  has_visible_tattoos: boolean;
}

interface SkipperInfo {
  id?: string;
  user_id?: string;
  phone_number?: string;
  whatsapp_number?: string;
  country_of_residence?: string;
  city?: string;
  roles?: string[];
  street_address?: string;
  city_of_birth?: string;
  country_of_birth?: string;
  passport_id_number?: string;
  skipper_license?: string;
  years_experience?: number | string;
  education_level?: string;
  spoken_languages?: string[];
  vessel_experience?: string[];
  educational_certifications?: string | null;
  teaching_experience?: boolean;
  available_dates?: Date[];
  insurance?: Boolean;
  insurance_expiry?: Date;
  other_relevant_certificates?: string;
  other_certifications?: string;
  work_locations?: string[];
  other_licenses?: string;
  references?: string;
  previous_companies?: string;
  professional_bio?: string;
  preferences?: Partial<UserPreferences>;
}

interface ExtendedUser {
  id?: string;
  name?: string;
  email?: string;
  whatsapp_number?: string;
  phone_number?: string;
  role?: string;
  skipper_info?: SkipperInfo;
  country_of_residence?: string;
  current_country?: string;
  city?: string;
  current_city?: string;
  street?: string;
  birth_place?: string;
  birth_city?: string;
  birth_country?: string;
  passport_id_number?: string;
  profile_photo?: string;
  avatar?: string;
  identification_proof?: string;
  skipper_license?: string;
  logbook_file?: string;
  testimonial_file?: string;
  years_experience?: number | string;
  education_level?: string;
  spoken_languages?: string[];
  work_locations?: string[];
  bio?: string;
  preferences?: Partial<UserPreferences>;
  verified?: boolean;
  updated_at?: string | Date;
  [key: string]: any; // Allow any additional properties to accommodate the User type
}

export async function fetchSkipperInfo(
  userId: string
): Promise<SkipperInfo | null> {
  const { data, error } = await supabase
    .from("skipper_info")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    console.error("Error fetching skipper info:", error);
    return null;
  }

  return data as SkipperInfo | null;
}
/**
 * Returns a list of required profile and optional fields that the user has not filled in.
 * @param user User object
 * @param documentUrls Optional: Map of document keys to URLs (for uploaded files)
 */
export function getMissingProfileFields(
  user: ExtendedUser,
  documentUrls: Record<string, string> = {}
): { required: string[]; optional: string[] } {
  const required: string[] = [];
  const optional: string[] = [];
  // Supabase joins return arrays — unwrap to a plain object
  const rawSkipperInfo = user.skipper_info;
  const skipperInfo: SkipperInfo = (
    Array.isArray(rawSkipperInfo) ? rawSkipperInfo[0] : rawSkipperInfo
  ) || {};

  console.log("skipperInfo", skipperInfo);

  if (user.role === "charter") {
    if (!user.name && !user.company_name) required.push("Company Name");
    if (!user.oib) required.push("OIB");
    if (!user.headquarters) required.push("Headquarters");
    if (!user.home_marina) required.push("Home Marina");
    
    if ((!user.phone_numbers || user.phone_numbers.length === 0) && !user.phone_number) {
      required.push("Phone Number");
    }
    
    if (!documentUrls["profile_photo"] && !user.profile_photo && !user.avatar) {
      required.push("Company Logo");
    }
    
    if (!user.other_marinas || user.other_marinas.length === 0) {
      optional.push("Other Marinas");
    }
    if (!user.fleet_size) {
      optional.push("Fleet Size");
    }
    return { required, optional };
  }

  // Basic info
  if (!user.phone_number && !skipperInfo.phone_number) {
    required.push("Phone Number");
  }
  // WhatsApp is OPTIONAL
  if (!user.whatsapp_number && !skipperInfo.whatsapp_number) {
    optional.push("WhatsApp Number");
  }
  const countryOfResidence =
    user.country_of_residence ||
    user.current_country ||
    skipperInfo.country_of_residence;
  if (!countryOfResidence) {
    required.push("Country of Residence");
  }
  const cityOfResidence = user.city || user.current_city || skipperInfo.city;
  if (!cityOfResidence) {
    required.push("City of Residence");
  }
  if (!skipperInfo.street_address) {
    required.push("Street Address");
  }

  // Birth info
  const cityOfBirth = skipperInfo.city_of_birth || user.birth_city;
  if (!cityOfBirth) {
    required.push("City of Birth");
  }
  const countryOfBirth = skipperInfo.country_of_birth || user.birth_country;
  if (!countryOfBirth) {
    required.push("Country of Birth");
  }
  if (!user.passport_id_number && !skipperInfo.passport_id_number) {
    required.push("Passport/ID Number");
  }

  // missing documents
  console.log(
    "Document URLs available:",
    documentUrls ? Object.keys(documentUrls) : "none"
  );

  const hasIdentityFromDocs =
    documentUrls["identification_proof"] || documentUrls["proof_of_id"];

  if (!hasIdentityFromDocs && !user["identification_proof"]) {
    required.push("Identity Document");
  }
  const hasBackIdentityFromDocs =
    documentUrls["identification_proof_back"] || // from UserDetailDialog
    documentUrls["proof_of_id_back"];           // fallback if somewhere else uses this

  if (!hasBackIdentityFromDocs) {
    required.push("Back Of Identity Document");
  }
  // Only require skipper license document if not set to 'N/A'
  const skipperLicenseValue =
    user.skipper_license ?? skipperInfo.skipper_license;
  if (
    skipperLicenseValue !== "N/A" &&
    !documentUrls["skipper_license"] &&
    !skipperLicenseValue
  ) {
    required.push("Skipper License");
  }
  // required skipper fields
  if (user.role === "skipper") {
    if (!user.years_experience && !skipperInfo.years_experience) {
      required.push("Years of Experience");
    }

    if (!user.education_level && !skipperInfo.education_level) {
      required.push("Education Level");
    }

    if (
      (!user.spoken_languages || user.spoken_languages.length === 0) &&
      (!skipperInfo.spoken_languages ||
        skipperInfo.spoken_languages.length === 0)
    ) {
      required.push("Spoken Languages");
    }

    if (
      (!user.work_locations || user.work_locations.length === 0) &&
      (!skipperInfo.work_locations ||
        skipperInfo.work_locations.length === 0)
    ) {
      required.push("Work Locations");
    }
    if (!user.bio && !skipperInfo.professional_bio) {
      required.push("Bio");
    }
    // previous companies is an optional field
    if (!user.previous_companies && !skipperInfo.previous_companies) {
      optional.push("Previous Companies");
    }
  }
  if (!skipperInfo.roles || skipperInfo.roles.length === 0) {
    required.push("Roles");
  }
  if (
    !skipperInfo.vessel_experience ||
    skipperInfo.vessel_experience.length === 0
  ) {
    required.push("Vessel Experience");
  }
  if (!skipperInfo.other_certifications) {
    optional.push("Other Certifications");
  }

  // educational Certifications optional
  if (!skipperInfo.educational_certifications) {
    optional.push("Educational Certifications");
  }

  // References optional
  if (!skipperInfo.references) {
    optional.push("References");
  }

  // only need insurance expiry date if they actually have insurance
  const hasInsurance =
    skipperInfo.insurance === true ||
    (user as any).has_insurance === true ||
    !!(documentUrls && documentUrls["insurance_file"]);
  if (hasInsurance && !skipperInfo.insurance_expiry) {
    required.push("Insurance Expiry Date");
  }
  if (
    !skipperInfo.available_dates ||
    skipperInfo.available_dates.length === 0
  ) {
    required.push("Available Dates");
  }

  // Other licenses optional
  if (!skipperInfo.other_licenses) {
    optional.push("Other Licenses");
  }
  // Preferences (optional, but can be checked)
  if (!user.preferences && !skipperInfo.preferences) {
    required.push("Preferences");
  } else {
    const prefs = user.preferences || skipperInfo.preferences;
    if (prefs && prefs.is_smoker === undefined) required.push("Smoker Status");
    if (prefs && prefs.allows_kids === undefined)
      required.push("Allows Kids");
    if (prefs && prefs.allows_pets === undefined)
      required.push("Allows Pets");
    if (prefs && prefs.lgbtq_friendly === undefined)
      required.push("LGBTQ+ Friendly");
    if (prefs && prefs.has_visible_tattoos === undefined)
      required.push("Visible Tattoos");
  }

  return { required, optional };
}
