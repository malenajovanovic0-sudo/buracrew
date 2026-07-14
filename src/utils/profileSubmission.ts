import { UserRole } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { supabase } from "@/integrations/supabase/client";
import {
  uploadSkipperDocuments,
  updateInfo,
} from "@/integrations/supabase/util/skipper";

interface ProfileSubmissionData {
  first_name: string;
  last_name: string;
  birth_city: string;
  birth_country: string;
  current_city: string;
  current_country: string;
  phone: string;
  selected_roles: string[];
  selected_locations: string[];
  selected_license: string;
  available_dates: Date[];
  unavailable_dates: Date[];
  account_name: string;
  spoken_languages: string[];
  booking_partners?: string[];
  education_level: string;
  is_smoker: "yes" | "no";
  allows_kids: "yes" | "no";
  allows_pets: "yes" | "no";
  lgbtq_friendly: "yes" | "no";
  has_visible_tattoos: "yes" | "no";
  profile_photo: File | string | null;
  years_experience: string;
  previous_companies: string;
  has_teaching_experience: "yes" | "no";
  logbook_file: File | null;
  testimonials: string;
  testimonial_file: File | null;
  bio: string;
  BURA_ID: string;
  passport_id: string;
  license_file: File | null;
  identification_proof: File | null;
  insurance_file: File | null;
  vessel_experience: string[] | null;
  //other_relevant_certificates: string[] | null;
  other_licenses: string | null;
  references: string | null;
  professional_bio: string | null;
  has_insurance: boolean | null;
  street: string | null;
  whatsapp: string | null;
  other_certifications: string | null;
  skipper_license: string | null;
  insurance_expiry: string | null;
}

export const prepareProfileData = (profileData: ProfileSubmissionData) => {
  const {
    first_name,
    last_name,
    current_city,
    current_country,
    birth_city,
    birth_country,
    phone,
    selected_roles,
    selected_locations,
    selected_license,
    available_dates,
    account_name,
    spoken_languages,
    booking_partners,
    education_level,
    is_smoker,
    allows_kids,
    allows_pets,
    lgbtq_friendly,
    has_visible_tattoos,
    profile_photo,
    years_experience,
    previous_companies,
    has_teaching_experience,
    logbook_file,
    testimonials,
    testimonial_file,
    bio,
    BURA_ID,
  } = profileData;

  return {
    name: `${first_name} ${last_name}`.trim(),
    role: selected_roles.includes("skipper")
      ? "skipper"
      : (selected_roles[0] as UserRole) || "skipper",
    location:
      current_city && current_country
        ? `${current_city}, ${current_country}`
        : undefined,
    phone_number: phone,
    birth_place:
      birth_city && birth_country
        ? `${birth_city}, ${birth_country}`
        : undefined,
    roles: selected_roles,
    work_locations: selected_locations,
    skipper_license: selected_license,
    available_dates: available_dates,
    account_name: account_name,
    profile_complete: true,
    spoken_languages: spoken_languages,
    booking_partners: booking_partners ?? [],
    education_level: education_level,
    preferences: {
      is_smoker: is_smoker === "yes",
      allows_kids: allows_kids === "yes",
      allows_pets: allows_pets === "yes",
      lgbtq_friendly: lgbtq_friendly === "yes",
      has_visible_tattoos: has_visible_tattoos === "yes",
    },
    profile_photo: profile_photo,
    years_experience: years_experience,
    previous_companies: previous_companies,
    teaching_experience: has_teaching_experience === "yes",
    logbook_file: logbook_file,
    testimonials: testimonials,
    testimonial_file: testimonial_file,
    bio: bio,
    BURA_ID: BURA_ID,
  };
};

// Create an automated insurance offer message
const createInsuranceOfferMessage = (firstName: string, lastName: string) => {
  return {
    id: `insurance-${uuidv4()}`,
    from: "BuraCrew Insurance",
    avatar: "",
    message: `Hello ${firstName}, we have received your request for insurance. Based on your profile, we have prepared an insurance offer for you. Please review the details below and proceed with payment to activate your insurance policy.\n\nInsurance Offer:\n- Comprehensive Skipper Liability Coverage\n- €2 million coverage limit\n- Valid for 12 months\n- Price: €299/year\n\nTo proceed with this offer, please reply to this message with "I accept the offer" and our team will guide you through the payment process.`,
    date: new Date(),
    read: false,
    pinned: true,
  };
};

export const handleProfileSubmission = async (
  data: ProfileSubmissionData,
  updateProfile: (userData: any) => Promise<void>,
  navigate: (path: string) => void,
  currentUser?: { id?: string; profile_photo?: string | null } | null,
  refreshUserData?: () => void
) => {
  try {
    console.log("test initial: ", data.vessel_experience);

    // console.log("=== Starting Profile Submission ===");

    if (!currentUser?.id) {
      throw new Error("No authenticated user found");
    }

    // Prepare files for upload
    const filesToUpload = [];

    if (data.profile_photo instanceof File) {
      filesToUpload.push({ file: data.profile_photo, type: "profile_photo" });
    }
    if (data.logbook_file instanceof File) {
      filesToUpload.push({ file: data.logbook_file, type: "logbook" });
    }
    if (data.testimonial_file instanceof File) {
      filesToUpload.push({
        file: data.testimonial_file,
        type: "testimonial",
      });
    }
    if (data.license_file instanceof File) {
      filesToUpload.push({ file: data.license_file, type: "license" });
    }
    if (data.identification_proof instanceof File) {
      filesToUpload.push({
        file: data.identification_proof,
        type: "proof_of_id",
      });
    }

    // Upload all files at once
    if (filesToUpload.length > 0) {
      // console.log("Uploading files:", filesToUpload);
      const uploadResult = await uploadSkipperDocuments(
        currentUser.id,
        filesToUpload
      );
      if (!uploadResult.success) {
        throw new Error(uploadResult.error || "Failed to upload files");
      }
    }
    // console.log("Files uploaded successfully");

    // Prepare preferences as JSONB
    const preferences = {
      is_smoker: data.is_smoker === "yes",
      allows_kids: data.allows_kids === "yes",
      allows_pets: data.allows_pets === "yes",
      lgbtq_friendly: data.lgbtq_friendly === "yes",
      has_visible_tattoos: data.has_visible_tattoos === "yes",
    };

    // Update profile with all data
    const profileData = {
      name: `${data.first_name} ${data.last_name}`,
      birth_place:
        data.birth_city && data.birth_country
          ? `${data.birth_city}, ${data.birth_country}`
          : undefined,
      location:
        data.current_city && data.current_country
          ? `${data.current_city}, ${data.current_country}`
          : undefined,
      phone_number: data.phone,
      roles: data.selected_roles,
      work_locations: data.selected_locations,
      skipper_license: data.selected_license,
      available_dates: data.available_dates,
      unavailable_dates: data.unavailable_dates,
      account_name: data.account_name,
      spoken_languages: data.spoken_languages,
      booking_partners: data.booking_partners ?? [],
      education_level: data.education_level,
      preferences,
      years_experience: data.years_experience,
      previous_companies: data.previous_companies,
      teaching_experience: data.has_teaching_experience === "yes",
      //other_relevant_certificates: data.other_relevant_certificates,
      bio: data.bio,
      testimonials: data.testimonials,
      profile_complete: true,
      BURA_ID: data.BURA_ID,
    };

    console.log("Submitting profile data:", profileData);

    try {
      await updateProfile(profileData);

      console.log("test: ", data.vessel_experience);

      // Also update the skipper_info table using the updateInfo function
      if (currentUser?.id) {
        // Prepare data for skipper_info table
        const skipperInfoData = {
          id: currentUser.id,
          BURA_ID: data.BURA_ID,
          work_locations: data.selected_locations,
          available_dates: data.available_dates.map((date) =>
            date.toISOString()
          ),
          spoken_languages: data.spoken_languages,
          booking_partners: data.booking_partners ?? [],
          education_level: data.education_level,
          years_experience: data.years_experience,
          previous_companies: data.previous_companies,
          teaching_experience: data.has_teaching_experience === "yes",
          preferences: {
            is_smoker: data.is_smoker === "yes",
            allows_kids: data.allows_kids === "yes",
            allows_pets: data.allows_pets === "yes",
            lgbtq_friendly: data.lgbtq_friendly === "yes",
            has_visible_tattoos: data.has_visible_tattoos === "yes",
          },
          country_of_birth: data.birth_country,
          city_of_birth: data.birth_city,
          passport_id_number: data.passport_id,
          country_of_residence: data.current_country,
          city: data.current_city,
          street_address: data.street,
          phone_number: data.phone,
          whatsapp_number: data.whatsapp,
          other_certifications: data.other_certifications,
          insurance: data.has_insurance,
          insurance_expiry: data.insurance_expiry,
          skipper_license: data.skipper_license,
          vessel_experience: data.vessel_experience,
          //other_relevant_certificates: data.other_relevant_certificates,
          other_licenses: data.other_licenses,
          references: data.references,
          professional_bio: data.bio,
        };

        console.log("Updating skipper info:", skipperInfoData);

        const updateResult = await updateInfo(skipperInfoData);
        if (!updateResult.success) {
          console.error(
            "Error updating skipper_info table:",
            updateResult.error
          );
          // Continue with the process even if this specific update fails
        }

        // Clear the profile setup data from localStorage after successful submission
        localStorage.removeItem(`skipperProfileSetup_${currentUser.id}`);
      }

      // Refresh the user data cache to ensure changes are immediately visible
      if (refreshUserData) {
        console.log("Refreshing user data cache after profile update");
        refreshUserData();
      }

      toast.success("Profile updated successfully!");
      navigate("/dashboard/skipper?tab=overview");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    }
  } catch (error) {
    console.error("Error in profile submission:", error);
    toast.error(
      error instanceof Error ? error.message : "Failed to update profile"
    );
  }
};