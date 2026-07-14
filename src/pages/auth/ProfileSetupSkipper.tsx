import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { countries } from "@/data/countries";
import {
  skipperLicenses,
  vesselExperience,
  languages,
  educationLevels,
  workLocations,
  roles,
} from "@/data/profileSetupData";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import BasicInfoStep from "@/components/profile-setup/BasicInfoStep";
import ContactInfoStep from "@/components/profile-setup/ContactInfoStep";
import PersonalInfoStep from "@/components/profile-setup/PersonalInfoStep";
import LicensesStep from "@/components/profile-setup/LicensesStep";
import AvailabilityStep from "@/components/profile-setup/AvailabilityStep";
import ProfessionalInfoStep from "@/components/profile-setup/ProfessionalInfoStep";
import AdditionalStep from "@/components/profile-setup/AdditionalStep";
import ProfileReviewStep from "@/components/profile-setup/ProfileReviewStep";
import { handleProfileSubmission } from "@/utils/profileSubmission";
import StepIndicator from "@/components/profile-setup/StepIndicator";
// import { sendWelcomeEmail } from "@/integrations/email/config";
import ProfileSetupContainer from "@/components/profile-setup/ProfileSetupContainer";
import {
  getSkipperInfoById,
  getUploadedFiles,
  updateInfo,
  updateSkipperInfo,
} from "@/integrations/supabase/util/skipper";
import { handleBucketUpload } from "@/hooks/useProfileSetupSkipper";
import { supabase } from "@/integrations/supabase/client";
import { set } from "date-fns";

// Prefernces shape
type Preferences = {
  is_smoker?: boolean;
  allows_kids?: boolean;
  allows_pets?: boolean;
  lgbtq_friendly?: boolean;
  has_visible_tattoos?: boolean;
};

function parsePreferences(p: unknown): Preferences {
  if (p && typeof p === "object" && !Array.isArray(p)) {
    const o = p as Record<string, unknown>;
    return {
      is_smoker: typeof o.is_smoker === "boolean" ? o.is_smoker : undefined,
      allows_kids:
        typeof o.allows_kids === "boolean" ? o.allows_kids : undefined,
      allows_pets:
        typeof o.allows_pets === "boolean" ? o.allows_pets : undefined,
      lgbtq_friendly:
        typeof o.lgbtq_friendly === "boolean" ? o.lgbtq_friendly : undefined,
      has_visible_tattoos:
        typeof o.has_visible_tattoos === "boolean"
          ? o.has_visible_tattoos
          : undefined,
    };
  }
  return {};
}

function toYMD(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const ProfileSetupSkipper = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isFromRegistration = searchParams.get("from") === "register";
  const isFromDashboard = searchParams.get("from") === "dashboard";
  const { user, updateProfile, refreshUserData } = useAuth();

  const [currentStep, setCurrentStep] = useState(0);
  const [isCurrentStepValid, setIsCurrentStepValid] = useState(false);

  const steps = [
    "Basic Info",
    "Contact",
    "Personal",
    "Professional",
    "Licenses",
    "Availability",
    "Additional",
    "Review",
  ];

  const getReturnPathAndLabel = () => {
    if (isFromDashboard) {
      return { returnPath: "/profile", returnLabel: "Back to Profile" };
    } else if (isFromRegistration) {
      return { returnPath: "/register", returnLabel: "Back to registration" };
    } else {
      return { returnPath: "/profile", returnLabel: "Back to Profile" };
    }
  };

  const { returnPath, returnLabel } = getReturnPathAndLabel();

  // Form data state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [birth_country, setBirth_country] = useState("");
  const [birth_city, setBirth_city] = useState("");
  const [passport_id_number, setPassport_id_number] = useState("");

  const [uploadedDocument, setUploadedDocument] = useState<File | null>(null);
  const [street, setStreet] = useState("");
  const [currentCity, setCurrentCity] = useState("");
  const [currentCountry, setCurrentCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  const [spokenLanguages, setSpokenLanguages] = useState<string[]>([]);
  const [bookingPartners, setBookingPartners] = useState<string[]>([]);
  const [educationLevel, setEducationLevel] = useState("");
  const [certifications, setCertifications] = useState("");
  const [isSmoker, setIsSmoker] = useState<"yes" | "no">("no");
  const [allowsKids, setAllowsKids] = useState<"yes" | "no">("yes");
  const [allowsPets, setAllowsPets] = useState<"yes" | "no">("yes");
  const [lgbtqFriendly, setLgbtqFriendly] = useState<"yes" | "no">("yes");
  const [hasVisibleTattoos, setHasVisibleTattoos] = useState<"yes" | "no">(
    "no"
  );

  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedLicense, setSelectedLicense] = useState("");
  const [uploadedLicense, setUploadedLicense] = useState<File | null>(null);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);
  const [availableDates, setAvailableDates] = useState<Date[]>([]);

  const [profilePhoto, setProfilePhoto] = useState<File | null | string>(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);

  const [yearsExperience, setYearsExperience] = useState("");
  const [previousCompanies, setPreviousCompanies] = useState("");
  const [hasTeachingExperience, setHasTeachingExperience] = useState<
    "yes" | "no"
  >("no");
  const [otherCertificates, setOtherCertificates] = useState<string[]>([]);
  const [otherCertificateText, setOtherCertificateText] = useState("");

  const [logbookFile, setLogbookFile] = useState<File | null>(null);
  const [testimonials, setTestimonials] = useState("");
  const [testimonialFile, setTestimonialFile] = useState<File | null>(null);
  const [bio, setBio] = useState("");

  const [insurancePolicy, setInsurancePolicy] = useState<File | null>(null);
  const [hasInsurance, setHasInsurance] = useState<boolean>(false);
  const [insuranceExpiry, setInsuranceExpiry] = useState<Date | null>(null);

  const [proofIdPath, setProofIdPath] = useState<string | null>(null);
  const [profilePhotoPath, setProfilePhotoPath] = useState<string | null>(null);
  const [licensePath, setLicensePath] = useState<string | null>(null);
  const [logbookPath, setLogbookPath] = useState<string | null>(null);
  const [testimonialPath, setTestimonialPath] = useState<string | null>(null);
  const [insurancePolicyPath, setInsurancePolicyPath] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      setFirstName(user.name?.split(" ")[0] || "");
      setLastName(user.name?.split(" ").slice(1).join(" ") || "");

      setPhone(user.phone_number || "");
      setSelectedRoles(user.roles || []);

      setBirth_city(user.city_of_birth || "");
      setBirth_country(user.country_of_birth || "");
      setPassport_id_number(user.passport_id_number || "");
      setWhatsapp(user.whatsapp_number || "");

      setCertifications(user.other_certifications || "");
      setYearsExperience(user.years_experience || "");
      setPreviousCompanies(user.previous_companies || "");
      setSelectedLicense(user.skipper_license || "");
      setSelectedExperience(user.vessel_experience || []);

      setIsSmoker(user.preferences?.is_smoker ? "yes" : "no");
      setAllowsKids(user.preferences?.allows_kids ? "yes" : "no");
      setAllowsPets(user.preferences?.allows_pets ? "yes" : "no");
      setLgbtqFriendly(user.preferences?.lgbtq_friendly ? "yes" : "no");
      setHasVisibleTattoos(
        user.preferences?.has_visible_tattoos ? "yes" : "no"
      );

      setHasTeachingExperience(user.teaching_experience ? "yes" : "no");
      setOtherCertificates(user.other_relevant_certificates || []);
      setOtherCertificateText(user.other_licenses || "");
      setAvailableDates(user.available_dates || []);
      setTestimonials(user.references || "");
      setBio(user.professional_bio || "");

      if (user.street_address) {
        setStreet(user.street_address);
      }
      if (user.city) setCurrentCity(user.city);
      if (user.country_of_residence) setCurrentCountry(user.country_of_residence);
    })();
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      try {
        const si = await getSkipperInfoById(user.id);
        if (!si) return;

        setSpokenLanguages(si.spoken_languages ?? []);
        setSelectedRoles(si.roles ?? []);
        setEducationLevel(si.education_level ?? "");
        setStreet(si.street_address ?? "");
        setCurrentCity(si.city ?? "");
        setCurrentCountry(si.country_of_residence ?? "");
        setSelectedLocations(si.work_locations ?? []);

        setYearsExperience(si.years_experience ?? "");
        setPreviousCompanies(si.previous_companies ?? "");

        const prefs = parsePreferences(si.preferences);
        setIsSmoker(prefs.is_smoker ? "yes" : "no");
        setAllowsKids(prefs.allows_kids ? "yes" : "no");
        setAllowsPets(prefs.allows_pets ? "yes" : "no");
        setLgbtqFriendly(prefs.lgbtq_friendly ? "yes" : "no");
        setHasVisibleTattoos(prefs.has_visible_tattoos ? "yes" : "no");

        setInsuranceExpiry(
          si.insurance_expiry ? new Date(si.insurance_expiry) : null
        );
        setHasInsurance(
          typeof si.insurance === "boolean"
            ? si.insurance
            : Boolean(si.insurance_expiry)
        );
      } catch (err) {
        console.error("Error fetching skipper_info:", err);
      }
    })();
  }, [user?.id]);

  useEffect(() => {
    (async () => {
      if (!user?.id) return;
      try {
        const files = await getUploadedFiles(user.id);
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

  useEffect(() => {
    if (currentStep !== steps.length - 1) return;
    const check = async () => {
      const existingFilesFromDB = user?.id
        ? await getUploadedFiles(user.id)
        : [];
      const existingFileTypes = existingFilesFromDB
        .map((file) => {
          const name = file.name;
          if (name.startsWith("profile_photo.")) return "profile_photo";
          if (name.startsWith("proof_of_id.")) return "proof_of_id";
          if (name.startsWith("license.")) return "license";
          if (name.startsWith("logbook.")) return "logbook";
          if (name.startsWith("testimonial_file.")) return "testimonial_file";
          return "";
        })
        .filter(Boolean);

      const hasProfilePhoto =
        profilePhoto || existingFileTypes.includes("profile_photo");
      const hasUploadedDocument =
        uploadedDocument || existingFileTypes.includes("proof_of_id");
      const hasUploadedLicense =
        uploadedLicense || existingFileTypes.includes("license");

      const requiredFields = {
        firstName,
        lastName,
        birth_city,
        birth_country,
        passport_id_number,
        currentCity,
        currentCountry,
        phone,
        selectedRoles,
        selectedLocations,
        selectedLicense,
        ...(selectedLicense !== "N/A" && {
          uploadedLicense: hasUploadedLicense,
        }),
        uploadedDocument: hasUploadedDocument,
        profilePhoto: hasProfilePhoto,
        yearsExperience,
        hasTeachingExperience,
        availableDates,
      };

      const missing = Object.entries(requiredFields)
        .filter(([_, value]) => {
          if (Array.isArray(value)) return value.length === 0;
          if (value instanceof Date) return false;
          return !value;
        })
        .map(([key]) => key);

      setIsCurrentStepValid(missing.length === 0);
    };
    check();
  }, [
    currentStep,
    steps.length,
    firstName,
    lastName,
    birth_city,
    birth_country,
    passport_id_number,
    currentCity,
    currentCountry,
    phone,
    selectedRoles,
    selectedLocations,
    selectedLicense,
    uploadedLicense,
    uploadedDocument,
    profilePhoto,
    yearsExperience,
    hasTeachingExperience,
    availableDates,
    user?.id,
  ]);

  const saveDraft = async () => {
    if (!user?.id) return;

    const name = `${firstName} ${lastName}`.trim();
    if (name) {
      const { error: uErr } = await supabase
        .from("users")
        .update({ name })
        .eq("id", user.id);
      if (uErr) console.error("users.name update error:", uErr);
    }

    const payload: any = {
      id: user.id,

      spoken_languages: spokenLanguages || null,
      booking_partners: bookingPartners || null,
      roles: selectedRoles || null,
      education_level: educationLevel || null,
      work_locations: selectedLocations || null,
      years_experience: yearsExperience || null,
      previous_companies: previousCompanies ?? null,
      preferences: {
        is_smoker: isSmoker === "yes",
        allows_kids: allowsKids === "yes",
        allows_pets: allowsPets === "yes",
        lgbtq_friendly: lgbtqFriendly === "yes",
        has_visible_tattoos: hasVisibleTattoos === "yes",
      },
      insurance: !!hasInsurance,
      insurance_expiry: insuranceExpiry ? toYMD(insuranceExpiry) : null,

      // personal + address
      country_of_birth: birth_country || null,
      city_of_birth: birth_city || null,
      passport_id_number: passport_id_number || null,
      country_of_residence: currentCountry || null,
      city: currentCity || null,
      street_address: street || null,
      phone_number: phone || null,
      whatsapp_number: whatsapp ?? null,

      // license + misc
      skipper_license: selectedLicense || null,
      vessel_experience: selectedExperience || null,
      other_relevant_certificates: otherCertificates ?? null,
      other_certifications: certifications ?? null,
      professional_bio: bio ?? null,

      references: testimonials ?? null,
      other_licenses: otherCertificateText ?? null,

      // dates
      available_dates: availableDates || null,
    };
    console.log(payload);

    updateSkipperInfo(payload);

    toast.success("Your progress has been saved.");
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    try {
      const existingFilesFromDB = user?.id
        ? await getUploadedFiles(user.id)
        : [];
      const existingFileTypes = existingFilesFromDB
        .map((file) => {
          const name = file.name;
          if (name.startsWith("profile_photo.")) return "profile_photo";
          if (name.startsWith("proof_of_id.")) return "proof_of_id";
          if (name.startsWith("license.")) return "license";
          if (name.startsWith("logbook.")) return "logbook";
          if (name.startsWith("testimonial_file.")) return "testimonial_file";
          return "";
        })
        .filter(Boolean);

      const hasProfilePhoto =
        profilePhoto || existingFileTypes.includes("profile_photo");
      const hasUploadedDocument =
        uploadedDocument || existingFileTypes.includes("proof_of_id");
      const hasUploadedLicense =
        uploadedLicense || existingFileTypes.includes("license");

      const requiredFields = {
        firstName,
        lastName,
        birth_city,
        birth_country,
        passport_id_number,
        currentCity,
        currentCountry,
        phone,
        selectedRoles,
        selectedLocations,
        selectedLicense,
        ...(selectedLicense !== "N/A" && {
          uploadedLicense: hasUploadedLicense,
        }),
        uploadedDocument: hasUploadedDocument,
        profilePhoto: hasProfilePhoto,
        yearsExperience,
        hasTeachingExperience,
        availableDates,
      };

      const missing = Object.entries(requiredFields)
        .filter(([_, value]) => {
          if (Array.isArray(value)) return value.length === 0;
          if (value instanceof Date) return false;
          return !value;
        })
        .map(([key]) => key);

      if (missing.length > 0) {
        toast.error(
          `Please complete all required fields: ${missing.join(", ")}`
        );
        return;
      }

      const profileData = {
        first_name: firstName,
        last_name: lastName,
        birth_city: birth_city,
        birth_country: birth_country,
        passport_id: passport_id_number,
        current_city: currentCity,
        current_country: currentCountry,
        street: street,
        phone: phone,
        whatsapp: whatsapp,
        selected_roles: selectedRoles,
        selected_locations: selectedLocations,
        selected_license: selectedLicense,
        available_dates: availableDates,
        unavailable_dates: [],
        account_name: `${firstName} ${lastName}`
          .toLowerCase()
          .replace(/\s+/g, "_"),
        spoken_languages: spokenLanguages,
        booking_partners: bookingPartners,
        education_level: educationLevel,
        other_certifications: certifications,
        is_smoker: isSmoker,
        allows_kids: allowsKids,
        allows_pets: allowsPets,
        lgbtq_friendly: lgbtqFriendly,
        has_visible_tattoos: hasVisibleTattoos,
        profile_photo: profilePhoto,
        years_experience: yearsExperience,
        previous_companies: previousCompanies,
        has_teaching_experience: hasTeachingExperience,
        logbook_file: logbookFile,
        references: testimonials,
        testimonial_file: testimonialFile,
        bio: bio,
        license_file: uploadedLicense,
        identification_proof: uploadedDocument,
        insurance_file: insurancePolicy,
        insurance_expiry: insuranceExpiry
          ? insuranceExpiry.toISOString()
          : null,
        skipper_license: selectedLicense,
        vessel_experience: selectedExperience,
        selected_experience: selectedExperience,
        has_insurance: hasInsurance,
        other_relevant_certificates: otherCertificates,
        other_licenses: otherCertificateText,
        BURA_ID: user?.BURA_ID,
        testimonials: testimonials,
        professional_bio: bio,
      };

      await handleProfileSubmission(
        profileData,
        updateProfile,
        navigate,
        user,
        refreshUserData
      );

      await updateInfo({ id: user!.id, roles: selectedRoles });

      // send welcome email
      // if (user?.email && user?.name) {
      //   try {
      //     await sendWelcomeEmail(user.email, user.name, "skipper");
      //   } catch (emailError) {
      //     console.error("Failed to send welcome email:", emailError);
      //   }
      // }

      toast.success("Profile updated successfully!");
      // navigate("/verification-pending");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile. Please try again.");
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <BasicInfoStep
            firstName={firstName}
            setFirstName={setFirstName}
            lastName={lastName}
            setLastName={setLastName}
            birth_country={birth_country}
            setBirth_country={setBirth_country}
            birth_city={birth_city}
            setBirth_city={setBirth_city}
            passport_id_number={passport_id_number}
            setPassport_id_number={setPassport_id_number}
            uploadedDocumentFront={uploadedDocument}
            setUploadedDocumentFront={(f) => {
              setUploadedDocument(f);
              handleBucketUpload(f, "proof_of_id", setProofIdPath, user?.id);
            }}
            countries={countries}
            setIsValid={setIsCurrentStepValid}
          />
        );
      case 1:
        return (
          <ContactInfoStep
            currentCountry={currentCountry}
            setCurrentCountry={setCurrentCountry}
            currentCity={currentCity}
            setCurrentCity={setCurrentCity}
            street={street}
            setStreet={setStreet}
            phone={phone}
            setPhone={setPhone}
            whatsapp={whatsapp}
            setWhatsapp={setWhatsapp}
            countries={countries}
            setIsValid={setIsCurrentStepValid}
          />
        );
      case 2:
        return (
          <PersonalInfoStep
            spokenLanguages={spokenLanguages}
            setSpokenLanguages={setSpokenLanguages}
            bookingPartners={bookingPartners}
            setBookingPartners={setBookingPartners}
            educationLevel={educationLevel}
            setEducationLevel={setEducationLevel}
            certifications={certifications}
            setCertifications={setCertifications}
            isSmoker={isSmoker}
            setIsSmoker={setIsSmoker}
            allowsKids={allowsKids}
            setAllowsKids={setAllowsKids}
            allowsPets={allowsPets}
            setAllowsPets={setAllowsPets}
            lgbtqFriendly={lgbtqFriendly}
            setLgbtqFriendly={setLgbtqFriendly}
            hasVisibleTattoos={hasVisibleTattoos}
            setHasVisibleTattoos={setHasVisibleTattoos}
            languages={languages}
            educationLevels={educationLevels}
            profilePhoto={profilePhoto}
            profilePhotoUrl={profilePhotoUrl}
            setProfilePhoto={(f) => {
              setProfilePhoto(f as File | null);
              handleBucketUpload(
                f as File | null,
                "profile_photo",
                setProfilePhotoPath,
                user?.id
              );
            }}
            setIsValid={setIsCurrentStepValid}
          />
        );
      case 3:
        return (
          <ProfessionalInfoStep
            selectedRoles={selectedRoles}
            setSelectedRoles={setSelectedRoles}
            selectedLocations={selectedLocations}
            setSelectedLocations={setSelectedLocations}
            roles={roles}
            workLocations={workLocations}
            yearsExperience={yearsExperience}
            setYearsExperience={setYearsExperience}
            previousCompanies={previousCompanies}
            setPreviousCompanies={setPreviousCompanies}
            insurancePolicy={insurancePolicy}
            setInsurancePolicy={(f) => {
              setInsurancePolicy(f);
              handleBucketUpload(
                f,
                "insurance",
                setInsurancePolicyPath,
                user?.id
              );
            }}
            insuranceExpiry={insuranceExpiry}
            setInsuranceExpiry={setInsuranceExpiry}
            hasInsurance={hasInsurance}
            setHasInsurance={setHasInsurance}
            setIsValid={setIsCurrentStepValid}
          />
        );
      case 4:
        return (
          <LicensesStep
            selectedLicense={selectedLicense}
            setSelectedLicense={setSelectedLicense}
            uploadedLicense={uploadedLicense}
            setUploadedLicense={(f) => {
              setUploadedLicense(f);
              handleBucketUpload(f, "license", setLicensePath, user?.id);
            }}
            selectedExperience={selectedExperience}
            setSelectedExperience={setSelectedExperience}
            skipperLicenses={skipperLicenses}
            vesselExperience={vesselExperience}
            hasTeachingExperience={hasTeachingExperience}
            setHasTeachingExperience={setHasTeachingExperience}
            otherCertificates={otherCertificates}
            setOtherCertificates={setOtherCertificates}
            otherCertificateText={otherCertificateText}
            setOtherCertificateText={setOtherCertificateText}
            setIsValid={setIsCurrentStepValid}
          />
        );
      case 5:
        return (
          <AvailabilityStep
            availableDates={availableDates}
            setAvailableDates={setAvailableDates}
            setIsValid={setIsCurrentStepValid}
          />
        );
      case 6:
        return (
          <AdditionalStep
            logbookFile={logbookFile}
            setLogbookFile={(f) => {
              setLogbookFile(f);
              handleBucketUpload(f, "logbook", setLogbookPath, user?.id);
            }}
            testimonials={testimonials}
            setTestimonials={setTestimonials}
            testimonialFile={testimonialFile}
            setTestimonialFile={(f) => {
              setTestimonialFile(f);
              handleBucketUpload(
                f,
                "testimonial",
                setTestimonialPath,
                user?.id
              );
            }}
            bio={bio}
            setBio={setBio}
          />
        );
      default:
        return (
          <>
            <ProfileReviewStep
              firstName={firstName}
              lastName={lastName}
              birth_city={birth_city}
              birth_country={birth_country}
              passport_id_number={passport_id_number}
              uploadedDocument={uploadedDocument}
              street={street}
              currentCity={currentCity}
              currentCountry={currentCountry}
              phone={phone}
              whatsapp={whatsapp}
              spokenLanguages={spokenLanguages}
              bookingPartners={bookingPartners}
              educationLevel={educationLevel}
              isSmoker={isSmoker}
              allowsKids={allowsKids}
              allowsPets={allowsPets}
              lgbtqFriendly={lgbtqFriendly}
              hasVisibleTattoos={hasVisibleTattoos}
              selectedRoles={selectedRoles}
              selectedLocations={selectedLocations}
              roles={roles}
              selectedLicense={selectedLicense}
              uploadedLicense={uploadedLicense}
              selectedExperience={selectedExperience}
              availableDates={availableDates}
              profilePhoto={profilePhoto}
              yearsExperience={yearsExperience}
              previousCompanies={previousCompanies}
              hasTeachingExperience={hasTeachingExperience}
              otherCertificates={otherCertificates}
              otherCertificateText={otherCertificateText}
              logbookFile={logbookFile}
              testimonials={testimonials}
              testimonialFile={testimonialFile}
              bio={bio}
              insurancePolicy={insurancePolicy}
              hasInsurance={hasInsurance}
              insuranceExpiry={insuranceExpiry}
              setIsValid={setIsCurrentStepValid}
            />
            <Button
              size="lg"
              className="w-full mt-6 h-14 text-lg rounded-xl"
              onClick={handleSubmit}
              disabled={!isCurrentStepValid}
            >
              Submit Profile
            </Button>
          </>
        );
    }
  };

  const handleContinueLater = async () => {
    await saveDraft();
    navigate("/");
  };

  return (
    <ProfileSetupContainer
      title="Complete Your Skipper Profile"
      subtitle="Let's set up your crew profile so you can get started."
      steps={steps}
      currentStep={currentStep}
      setCurrentStep={setCurrentStep}
      handleSubmit={handleSubmit}
      isFromRegistration={isFromRegistration}
      returnPath={returnPath}
      returnLabel={returnLabel}
      isCurrentStepValid={isCurrentStepValid}
    >
      {renderStep()}

      {currentStep !== steps.length - 1 && (
        <div className="mt-4 text-center">
          <button
            type="button"
            className="text-sm text-blue-600 hover:underline"
            onClick={handleContinueLater}
          >
            Save progress and go to Home
          </button>
        </div>
      )}
    </ProfileSetupContainer>
  );
};

export default ProfileSetupSkipper;
