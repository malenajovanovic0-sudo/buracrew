import { format } from "date-fns";
import { profileLabels } from "../constants";

interface LicenseInfoSectionProps {
  selectedLicense: string;
  uploadedLicense: File | null;
  selectedExperience: string[];
  hasTeachingExperience: "yes" | "no";
  otherCertificates: string[];
  otherCertificateText: string;
  availableDates: Date[];
  existingFiles?: string[];
}

const LicenseInfoSection = ({
  selectedLicense,
  uploadedLicense,
  selectedExperience,
  hasTeachingExperience,
  otherCertificates,
  otherCertificateText,
  availableDates,
  existingFiles = [],
}: LicenseInfoSectionProps) => {
  // Check if required fields are missing
  const isMissingLicense = !selectedLicense;
  // License document is only required if license is not "N/A"
  const isLicenseDocumentRequired = selectedLicense !== "N/A" && selectedLicense !== "";
  const isMissingLicenseDocument = isLicenseDocumentRequired && !uploadedLicense && !existingFiles.includes('license');
  const isMissingExperience = selectedExperience.length === 0;
  const isMissingAvailability = availableDates.length === 0;
  // Find the earliest and latest date in availableDates
  const startDate =
    availableDates.length > 0
      ? new Date(Math.min(...availableDates.map((d) => d.getTime())))
      : null;
  const endDate =
    availableDates.length > 0
      ? new Date(Math.max(...availableDates.map((d) => d.getTime())))
      : null;

  return (
    <div className="rounded-xl border-2 border-gray-200 bg-card shadow-sm overflow-hidden mb-6">
      <div className="p-5 border-b-2 border-gray-200 bg-gray-50">
        <h3 className="text-xl font-semibold text-black">
          Licences & Experience
        </h3>
      </div>
      <div className="p-5 space-y-4">
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.skipperLicense}</p>
          <p
            className={`text-xl ${isMissingLicense ? "text-red-500 font-semibold" : "text-gray-700"}`}
          >
            {selectedLicense || "Required - Not specified"}
          </p>
          {isMissingLicense && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.licenseDocument}</p>
          <p
            className={`text-xl ${isMissingLicenseDocument ? "text-red-500 font-semibold" : "text-gray-700"}`}
          >
            {uploadedLicense
              ? "Uploaded"
              : existingFiles.includes('license')
                ? "Already uploaded"
                : selectedLicense === "N/A"
                  ? "Not required (N/A license selected)"
                  : "Required - Not uploaded"}
          </p>
          {isMissingLicenseDocument && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.vesselExperience}</p>
          <p
            className={`text-xl ${isMissingExperience ? "text-red-500 font-semibold" : "text-gray-700"}`}
          >
            {selectedExperience.length > 0
              ? selectedExperience.join(", ")
              : "Required - No experience selected"}
          </p>
          {isMissingExperience && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">
            {profileLabels.teachingExperience}
          </p>
          <p className="text-xl text-gray-700">
            {hasTeachingExperience === "yes" ? "Yes" : "No"}
          </p>
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">
            {profileLabels.otherCertificates}
          </p>
          <p className="text-xl text-gray-700">
            {otherCertificates.length > 0 || otherCertificateText
              ? (otherCertificates.length > 0
                ? otherCertificates.join(", ")
                : "") +
              (otherCertificateText
                ? (otherCertificates.length > 0 ? ", " : "") +
                otherCertificateText
                : "")
              : "Not specified"}
          </p>
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">Availability Period</p>
          {startDate && endDate ? (
            <p className="text-xl text-gray-700 flex items-center gap-2">
              From{" "}
              <span className="font-semibold px-2 py-1 border border-green-300 rounded">
                {format(startDate, "MMMM d, yyyy")}
              </span>
              to{" "}
              <span className="font-semibold px-2 py-1 border border-green-300 rounded">
                {format(endDate, "MMMM d, yyyy")}
              </span>
              <span className="text-sm text-green-600 ml-2">
                ({availableDates.length} days)
              </span>
            </p>
          ) : (
            <p
              className={`text-xl ${isMissingAvailability ? "text-red-500 font-semibold" : "text-gray-700"}`}
            >
              Required - No availability set
            </p>
          )}
          {isMissingAvailability && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LicenseInfoSection;
