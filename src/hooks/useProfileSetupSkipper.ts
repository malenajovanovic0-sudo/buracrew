import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
// import { fileToBase64, base64ToFile } from "@/utils/fileUtils";
import { supabase } from "@/integrations/supabase/client";
import { updateSkipperInfo } from "@/integrations/supabase/util/skipper";

const BUCKET = "user-info" as const;
export type FileKey =
  | "profile_photo"
  | "license"
  | "logbook"
  | "testimonial"
  | "proof_of_id"
  | "insurance";

// Gets the file extension from a filename
function getFileExtension(name: string) {
  return (name.split(".").pop() || "bin").toLowerCase();
}

// Uploads a file to Supabase Storage and returns the file path
async function uploadUserFiles(userId: string, key: FileKey, file: File) {
  const fileExt = getFileExtension(file.name);
  const fileName = `${userId}/${key}.${fileExt}`;

  // First list all files in the user's directory to clean up old files
  const { data: existingFiles } = await supabase.storage
    .from(BUCKET)
    .list(userId);

  if (existingFiles) {
    // Find and remove any existing files of the same type
    const filesToRemove = existingFiles
      .filter((f) => f.name.startsWith(key + "."))
      .map((f) => `${userId}/${f.name}`);

    if (filesToRemove.length > 0) {
      await supabase.storage
        .from(BUCKET)
        .remove(filesToRemove)
        .catch((error) => {
          console.error(`Error removing old files:`, error);
        });
    }
  }

  // Upload the new file
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, file, { contentType: file.type });

  if (error) throw error;
  return fileName;
}

// Returns a list of files for the user
async function listUserFiles(userId: string) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .list(`${userId}`, { limit: 100 });
  if (error) throw error;
  return data ?? [];
}

// Generate a temporary signed URL for a file for privacy (e.g. proof of id, license etc)
async function getSignedUrl(path: string, seconds = 600) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, seconds);
  if (error) throw error;
  return data.signedUrl;
}
export async function handleBucketUpload(
  file: File | null,
  key: FileKey,
  setPath: (p: string | null) => void,
  userId?: string
) {
  if (!file) {
    setPath(null);
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    alert("File too large, max size is 5MB");
    return;
  }
  if (!userId) {
    alert("You must be logged in to upload files");
    return;
  }
  try {
    const path = await uploadUserFiles(userId, key, file);
    setPath(path);
  } catch (error) {
    alert("Upload failed. Please try again.");
  }
}

export function useProfileSetupSkipper() {
  const { user } = useAuth();

  // Basic Info state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birth_country, setBirth_country] = useState("");
  const [birth_city, setBirth_city] = useState("");
  const [proofIdPath, setProofIdPath] = useState<string | null>(null);
  const [passport_id_number, setPassportId] = useState("");
  const [skipperId, setSkipperId] = useState("");

  // Contact Info state
  const [currentCountry, setCurrentCountry] = useState("");
  const [currentCity, setCurrentCity] = useState("");
  const [street, setStreet] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  // Personal Info state
  const [spokenLanguages, setSpokenLanguages] = useState<string[]>([]);
  const [bookingPartners, setBookingPartners] = useState<string[]>([]);
  const [educationLevel, setEducationLevel] = useState("");
  const [certifications, setCertifications] = useState("");
  const [isSmoker, setIsSmoker] = useState<"yes" | "no">("no");
  const [allowsKids, setAllowsKids] = useState<"yes" | "no">("yes");
  const [allowsPets, setAllowsPets] = useState<"yes" | "no">("yes");
  const [lgbtqFriendly, setLgbtqFriendly] = useState<"yes" | "no">("yes");
  const [hasVisibleTattoos, setHasVisibleTattoos] = useState<"yes" | "no">(
    "yes"
  );
  const [profilePhotoPath, setProfilePhotoPath] = useState<string | null>(null);

  // Business Info state
  const [accountName, setAccountName] = useState("");
  const [accountAddress, setAccountAddress] = useState("");

  // Professional Info state
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [yearsExperience, setYearsExperience] = useState("");
  const [previousCompanies, setPreviousCompanies] = useState("");
  const [insurancePolicyPath, setInsurancePolicyPath] = useState<string | null>(
    null
  );
  const [hasInsurance, setHasInsurance] = useState<boolean>(false);
  const [insuranceExpiry, setInsuranceExpiry] = useState<Date | null>(null);

  // Licenses state
  const [selectedLicense, setSelectedLicense] = useState("");
  const [licensePath, setLicensePath] = useState<string | null>(null);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [hasTeachingExperience, setHasTeachingExperience] = useState<
    "yes" | "no"
  >("no");
  const [otherCertificates, setOtherCertificates] = useState<string[]>([]);
  const [otherCertificateText, setOtherCertificateText] = useState("");

  // Availability state
  const [availableDates, setAvailableDates] = useState<Date[]>([]);
  const [unavailableDates, setUnavailableDates] = useState<Date[]>([]);

  // Additional Info state
  const [logbookPath, setLogbookPath] = useState<string | null>(null);
  const [testimonialPath, setTestimonialPath] = useState<string | null>(null);
  const [bio, setBio] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      // Load existing data from skipper_info
      const { data: sk, error: skErr } = await supabase
        .from("skipper_info")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (!skErr && sk) {
        setBirth_country(sk.country_of_birth ?? "");
        setBirth_city(sk.city_of_birth ?? "");
        setPassportId(sk.passport_id_number ?? "");
        setSkipperId(sk.BURA_ID ?? "");

        setCurrentCountry(sk.country_of_residence ?? "");
        setCurrentCity(sk.city ?? "");
        setStreet(sk.street_address ?? "");
        setPhone(sk.phone_number ?? "");
        setWhatsapp(sk.whatsapp_number ?? "");

        setSpokenLanguages(sk.spoken_languages ?? []);
        setBookingPartners(sk.booking_partners ?? []);
        setEducationLevel(sk.education_level ?? "");
        setCertifications(sk.other_certifications ?? "");

        // Normalize JSONB -> object
        const prefsRaw = sk.preferences;
        let prefs: any = {};
        try {
          prefs =
            typeof prefsRaw === "string"
              ? JSON.parse(prefsRaw)
              : (prefsRaw ?? {});
        } catch {
          prefs = {};
        }

        const yn = (v: unknown) => (v === true || v === "yes" ? "yes" : "no");

        setIsSmoker(yn((prefs as any).is_smoker));
        setAllowsKids(yn((prefs as any).allows_kids));
        setAllowsPets(yn((prefs as any).allows_pets));
        setLgbtqFriendly(yn((prefs as any).lgbtq_friendly));
        setHasVisibleTattoos(yn((prefs as any).has_visible_tattoos));

        setSelectedLocations(sk.work_locations ?? []);
        setYearsExperience(sk.years_experience ?? "");
        setPreviousCompanies(sk.previous_companies ?? "");

        setHasInsurance(!!sk.insurance);
        setInsuranceExpiry(
          sk.insurance_expiry ? new Date(sk.insurance_expiry) : null
        );

        setSelectedLicense(sk.skipper_license ?? "");
        setSelectedExperience(sk.vessel_experience ?? []);
        setHasTeachingExperience(sk.teaching_experience ? "yes" : "no");

        setOtherCertificates(sk.other_relevant_certificates ?? []);
        setOtherCertificateText("");

        setAvailableDates(
          (sk.available_dates ?? []).map((d: string) => new Date(d))
        );
        setUnavailableDates(
          (sk.unavailable_dates ?? []).map((d: string) => new Date(d))
        );

        setBio(sk.professional_bio ?? "");
      }

      const { data: u } = await supabase
        .from("users")
        .select("name")
        .eq("id", user.id)
        .single();

      if (u?.name) {
        const parts = u.name.split(" ");
        setFirstName(parts[0] ?? "");
        setLastName(parts.slice(1).join(" ") ?? "");
      }
    })();
  }, [user?.id]);

  useEffect(() => {
    (async () => {
      if (!user?.id) return;
      try {
        const files = await listUserFiles(user.id);
        for (const f of files) {
          const fullPath = `${user.id}/${f.name}`;
          if (f.name.startsWith("profile_photo."))
            setProfilePhotoPath(fullPath);
          if (f.name.startsWith("license.")) setLicensePath(fullPath);
          if (f.name.startsWith("logbook.")) setLogbookPath(fullPath);
          if (f.name.startsWith("proof_of_id.")) setProofIdPath(fullPath);
          if (f.name.startsWith("insurance.")) setInsurancePolicyPath(fullPath);
          if (f.name.startsWith("testimonial.")) setTestimonialPath(fullPath);
        }
      } catch (err) {
        console.error("failed to list user files:", err);
      }
    })();
  }, [user?.id]);

  function toYMD(d: Date) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  async function saveToDatabase() {
    if (!user?.id) throw new Error("No authenticated user");

    const name = `${firstName} ${lastName}`.trim();
    const { error: userErr } = await supabase
      .from("users")
      .update({ name })
      .eq("id", user.id);
    if (userErr) throw userErr;

    const payload = {
      id: user.id,
      skipper_id: skipperId || null,

      // arrays
      work_locations: selectedLocations ?? null,
      spoken_languages: spokenLanguages ?? null,
      booking_partners: bookingPartners ?? null,
      vessel_experience: selectedExperience ?? null,

      available_dates: (availableDates ?? []).map(toYMD) ?? null,
      unavailable_dates: (unavailableDates ?? []).map(toYMD) ?? null,

      // core fields
      education_level: educationLevel || null,
      years_experience: yearsExperience || null,
      previous_companies: previousCompanies || null,
      teaching_experience: hasTeachingExperience === "yes",

      preferences: {
        is_smoker: isSmoker === "yes",
        allows_kids: allowsKids === "yes",
        allows_pets: allowsPets === "yes",
        lgbtq_friendly: lgbtqFriendly === "yes",
        has_visible_tattoos: hasVisibleTattoos === "yes",
      },

      // personal + address
      country_of_birth: birth_country || null,
      city_of_birth: birth_city || null,
      passport_id_number: passport_id_number || null,
      country_of_residence: currentCountry || null,
      city: currentCity || null,
      street_address: street || null,
      phone_number: phone || null,
      whatsapp_number: whatsapp || null,

      // insurance
      insurance: !!hasInsurance,
      insurance_expiry: insuranceExpiry ? toYMD(insuranceExpiry) : null,

      // license + misc
      skipper_license: selectedLicense || null,
      other_relevant_certificates: otherCertificates ?? null,
      other_certifications: certifications || null,
      professional_bio: bio || null,
    };

    updateSkipperInfo(payload);

    return { ok: true };
  }

  return {
    // Basic Info
    firstName,
    setFirstName,
    lastName,
    setLastName,
    birth_city,
    proofIdPath,
    setProofId: (file: File | null) =>
      handleBucketUpload(file, "proof_of_id", setProofIdPath, user?.id),

    // Contact Info
    currentCountry,
    setCurrentCountry,
    birth_country,
    setBirth_country,
    currentCity,
    setCurrentCity,
    street,
    setStreet,
    phone,
    setPhone,
    whatsapp,
    setWhatsapp,

    // Personal Info
    spokenLanguages,
    setSpokenLanguages,
    bookingPartners,
    setBookingPartners,
    educationLevel,
    setEducationLevel,
    certifications,
    setCertifications,
    isSmoker,
    setIsSmoker,
    allowsKids,
    setAllowsKids,
    allowsPets,
    setAllowsPets,
    lgbtqFriendly,
    setLgbtqFriendly,
    hasVisibleTattoos,
    setHasVisibleTattoos,
    setProfilePhotoPath,
    profilePhotoPath,
    setProfilePhoto: (file: File | null) =>
      handleBucketUpload(file, "profile_photo", setProfilePhotoPath, user?.id),

    // Business Info
    accountName,
    setAccountName,
    accountAddress,
    setAccountAddress,

    // Professional Info
    selectedRoles,
    setSelectedRoles,
    selectedLocations,
    setSelectedLocations,
    yearsExperience,
    setYearsExperience,
    previousCompanies,
    setPreviousCompanies,
    insurancePolicyPath,
    setInsurancePolicy: (file: File | null) =>
      handleBucketUpload(file, "insurance", setInsurancePolicyPath, user?.id),
    hasInsurance,
    setHasInsurance,
    insuranceExpiry,
    setInsuranceExpiry,

    // Licenses state
    selectedLicense,
    setSelectedLicense,
    licensePath,
    setLicense: (file: File | null) =>
      handleBucketUpload(file, "license", setLicensePath, user?.id),
    selectedExperience,
    setSelectedExperience,
    hasTeachingExperience,
    setHasTeachingExperience,
    otherCertificates,
    setOtherCertificates,
    otherCertificateText,
    setOtherCertificateText,

    // Availability state
    availableDates,
    setAvailableDates,
    unavailableDates,
    setUnavailableDates,
    unavailable_dates: unavailableDates,

    // Additional Info
    bio,
    setBio,

    // Snake case aliases for StepRenderer
    first_name: firstName,
    last_name: lastName,
    country_of_birth: birth_country,
    city_of_birth: birth_city,
    // passport_id: passportId,
    // uploaded_document: uploadedDocument,
    passport_id_number: passport_id_number,
    current_country: currentCountry,
    current_city: currentCity,
    spoken_languages: spokenLanguages,
    booking_partners: bookingPartners,
    education_level: educationLevel,
    is_smoker: isSmoker,
    allows_kids: allowsKids,
    allows_pets: allowsPets,
    lgbtq_friendly: lgbtqFriendly,
    has_visible_tattoos: hasVisibleTattoos,
    // profile_photo: profilePhoto,
    account_name: accountName,
    account_address: accountAddress,
    selected_roles: selectedRoles,
    selected_locations: selectedLocations,
    years_experience: yearsExperience,
    previous_companies: previousCompanies,
    // insurance_policy: insurancePolicy,
    insurance_expiry: insuranceExpiry,
    has_insurance: hasInsurance,
    selected_license: selectedLicense,
    // uploaded_license: uploadedLicense,
    selected_experience: selectedExperience,
    has_teaching_experience: hasTeachingExperience,
    other_certificates: otherCertificates,
    other_certificate_text: otherCertificateText,
    available_dates: availableDates,
    logbookPath,
    setLogbook: (file: File | null) =>
      handleBucketUpload(file, "logbook", setLogbookPath, user?.id),
    testimonialPath,
    setTestimonialFile: (file: File | null) =>
      handleBucketUpload(file, "testimonial", setTestimonialPath, user?.id),
    skipperId,
    setSkipperId,
    saveToDatabase,
  };
}
