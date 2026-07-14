import { profileLabels } from "./constants";
import ProfileHeader from "./review/ProfileHeader";
import BasicInfoSection from "./review/BasicInfoSection";
import ContactInfoSection from "./review/ContactInfoSection";
import PersonalInfoSection from "./review/PersonalInfoSection";
import ProfessionalInfoSection from "./review/ProfessionalInfoSection";
import LicenseInfoSection from "./review/LicenseInfoSection";
import AdditionalInfoSection from "./review/AdditionalInfoSection";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { listUserFilesWithUrls, type UserFile } from "@/utils/fileUtils";
import { useAuth } from "@/contexts/AuthContext";

interface ProfileReviewStepProps {
  firstName: string;
  lastName: string;
  birth_city: string;
  birth_country: string;
  passport_id_number: string;
  uploadedDocument: File | null;
  street: string;
  currentCity: string;
  currentCountry: string;
  phone: string;
  whatsapp: string;
  spokenLanguages: string[];
  bookingPartners?: string[];
  educationLevel: string;
  isSmoker: "yes" | "no";
  allowsKids: "yes" | "no";
  allowsPets: "yes" | "no";
  lgbtqFriendly: "yes" | "no";
  hasVisibleTattoos: "yes" | "no";
  selectedRoles: string[];
  selectedLocations: string[];
  roles: { id: string; label: string }[];
  selectedLicense: string;
  uploadedLicense: File | null;
  selectedExperience: string[];
  availableDates: Date[];
  profilePhoto: File | null | string;
  yearsExperience: string;
  previousCompanies: string;
  hasTeachingExperience: "yes" | "no";
  otherCertificates: string[];
  otherCertificateText: string;
  logbookFile: File | null;
  testimonials: string;
  testimonialFile: File | null;
  bio: string;
  insurancePolicy?: File | null;
  hasInsurance?: boolean;
  insuranceExpiry?: Date | null;
  setIsValid?: (isValid: boolean) => void;
}

const ProfileReviewStep = (props: ProfileReviewStepProps) => {
  const { user } = useAuth();
  const [existingFiles, setExistingFiles] = useState<string[]>([]);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [fileLinks, setFileLinks] = useState<Record<string, string>>({});


  // Fetch existing files from the database
  useEffect(() => {
    const fetchExistingFiles = async () => {
      if (user?.id) {
        try {
          const files: UserFile[] = await listUserFilesWithUrls(user.id);

          // existing file "types" (for your current missing-fields checks)
          const fileTypes = files
            .map((f) => f.type) // type is already normalized in your utils
            .filter(Boolean);

          setExistingFiles(fileTypes as string[]);

          // map of type -> signed/public URL (for links)
          const links = Object.fromEntries(
            files
              .filter((f) => !!f.url)
              .map((f) => [f.type, f.url as string])
          );
          setFileLinks(links);
        } catch (error) {
          console.error("Error fetching existing files:", error);
        }
      }
      setLoading(false);
    };

    fetchExistingFiles();
  }, [user?.id]);


  // Check for missing required fields after we know which files exist
  useEffect(() => {
    if (loading) return;

    const missing: string[] = [];

    // Basic Info
    if (!props.firstName) missing.push("First Name");
    if (!props.lastName) missing.push("Last Name");
    if (!props.birth_city) missing.push("City of Birth");
    if (!props.birth_country) missing.push("Country of Birth");
    if (!props.passport_id_number) missing.push("Passport/ID Number");
    if (!props.uploadedDocument && !existingFiles.includes("proof_of_id"))
      missing.push("Identity Document");
    if (!props.profilePhoto && !existingFiles.includes("profile_photo"))
      missing.push("Profile Photo");

    // Contact Info
    if (!props.currentCity) missing.push("Current City");
    if (!props.currentCountry) missing.push("Current Country");
    if (!props.phone) missing.push("Phone Number");

    // Professional Info
    if (props.selectedRoles.length === 0) missing.push("Roles");
    if (props.selectedLocations.length === 0) missing.push("Work Locations");
    if (!props.yearsExperience) missing.push("Years of Experience");
    // Previous Companies is optional - should not be required

    // License Info
    if (!props.selectedLicense) missing.push("License Type");
    // Only require license document if license is not "N/A"
    if (
      props.selectedLicense !== "N/A" &&
      !props.uploadedLicense &&
      !existingFiles.includes("license")
    )
      missing.push("License Document");
    if (props.selectedExperience.length === 0)
      missing.push("Vessel Experience");
    if (props.availableDates.length === 0) missing.push("Available Dates");

    setMissingFields(missing);

    // Update the parent component's validation state
    if (props.setIsValid) {
      props.setIsValid(missing.length === 0);
    }
  }, [props, existingFiles, loading]);
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold mb-6">Profile Review</h2>

      {missingFields.length > 0 && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Missing Required Fields</AlertTitle>
          <AlertDescription>
            <p>Please complete the following required fields:</p>
            <ul className="list-disc pl-5 mt-2">
              {missingFields.map((field) => (
                <li key={field}>{field}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <ProfileHeader
        firstName={props.firstName}
        lastName={props.lastName}
        selectedRoles={props.selectedRoles}
        roles={props.roles}
        profilePhoto={props.profilePhoto}
      />
      {/* Documents on file */}
      <div className="rounded-xl border-2 border-gray-200 bg-card shadow-sm overflow-hidden mb-6">
        <div className="p-5 border-b-2 border-gray-200 bg-gray-50">
          <h3 className="text-xl font-semibold text-black">Documents on file</h3>
          <p className="text-sm text-muted-foreground mt-1">
            These links are temporary signed URLs where applicable.
          </p>
        </div>

        <div className="p-5 space-y-2 text-sm">
          {loading ? (
            <p className="text-muted-foreground">Loading files…</p>
          ) : Object.keys(fileLinks).length === 0 ? (
            <p className="text-muted-foreground italic">No files uploaded yet.</p>
          ) : (
            <ul className="list-disc pl-5 space-y-1">

              {[
                ["profile_photo", "Profile photo"],
                ["proof_of_id", "Proof of ID"],
                ["license", "License"],
                ["logbook", "Logbook"],
                ["testimonial", "Testimonial"],
                ["insurance", "Insurance"],
                ["other", "Other"],
              ].map(([key, label]) =>
                fileLinks[key] ? (
                  <li key={key}>
                    <span className="text-gray-700">{label}: </span>
                    <a
                      href={fileLinks[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-blue-600"
                    >
                      View
                    </a>
                  </li>
                ) : null
              )}
            </ul>
          )}
        </div>
      </div>


      <BasicInfoSection
        firstName={props.firstName}
        lastName={props.lastName}
        birth_city={props.birth_city}
        birth_country={props.birth_country}
        passport_id_number={props.passport_id_number}
        uploadedDocument={props.uploadedDocument}
        profilePhoto={props.profilePhoto}
        existingFiles={existingFiles}
      />

      <ContactInfoSection
        street={props.street}
        currentCity={props.currentCity}
        currentCountry={props.currentCountry}
        phone={props.phone}
        whatsapp={props.whatsapp}
      />

      <PersonalInfoSection
        spokenLanguages={props.spokenLanguages}
        bookingPartners={props.bookingPartners}
        educationLevel={props.educationLevel}
        isSmoker={props.isSmoker}
        allowsKids={props.allowsKids}
        allowsPets={props.allowsPets}
        lgbtqFriendly={props.lgbtqFriendly}
        hasVisibleTattoos={props.hasVisibleTattoos}
      />

      <ProfessionalInfoSection
        selectedRoles={props.selectedRoles}
        roles={props.roles}
        selectedLocations={props.selectedLocations}
        yearsExperience={props.yearsExperience}
        previousCompanies={props.previousCompanies}
        insurancePolicy={props.insurancePolicy}
        hasInsurance={props.hasInsurance}
        insuranceExpiry={props.insuranceExpiry}
      />

      <LicenseInfoSection
        selectedLicense={props.selectedLicense}
        uploadedLicense={props.uploadedLicense}
        selectedExperience={props.selectedExperience}
        hasTeachingExperience={props.hasTeachingExperience}
        otherCertificates={props.otherCertificates}
        otherCertificateText={props.otherCertificateText}
        availableDates={props.availableDates}
        existingFiles={existingFiles}
      />

      <AdditionalInfoSection
        logbookFile={props.logbookFile}
        testimonials={props.testimonials}
        testimonialFile={props.testimonialFile}
        bio={props.bio}
        existingFiles={existingFiles}
      />
    </div>
  );
};

export default ProfileReviewStep;
