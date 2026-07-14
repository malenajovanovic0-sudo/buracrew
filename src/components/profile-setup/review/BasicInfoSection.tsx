import { profileLabels } from "../constants";
import { useState, useEffect } from "react";

interface BasicInfoSectionProps {
  firstName: string;
  lastName: string;
  birth_city: string;
  birth_country: string;
  passport_id_number: string;
  uploadedDocument: File | null;
  profilePhoto: File | null | string;
  existingFiles?: string[];
}

const BasicInfoSection = ({
  firstName,
  lastName,
  birth_city,
  birth_country,
  passport_id_number,
  uploadedDocument,
  profilePhoto,
  existingFiles = [],
}: BasicInfoSectionProps) => {
  // Check if fields are missing
  const isMissingFirstName = !firstName;
  const isMissingLastName = !lastName;
  const isMissingBirthInfo = !birth_city || !birth_country;
  const isMissingPassportId = !passport_id_number;
  const isMissingDocument =
    !uploadedDocument && !existingFiles.includes("proof_of_id");
  const [photoUploaded, setPhotoUploaded] = useState(false);

  useEffect(() => {
    // Determine if a photo is provided (either as File or string URL)
    // or exists in the database
    if (profilePhoto || existingFiles.includes("profile_photo")) {
      setPhotoUploaded(true);
    } else {
      setPhotoUploaded(false);
    }
  }, [profilePhoto, existingFiles]);

  return (
    <div className="rounded-xl border-2 border-gray-200 bg-card shadow-sm overflow-hidden mb-6">
      <div className="p-5 border-b-2 border-gray-200 bg-gray-50">
        <h3 className="text-xl font-semibold text-black">Basic Information</h3>
      </div>
      <div className="p-5 space-y-4">
        <div className="space-y-3">
          <p className="text-lg text-black">Full Name</p>
          <p
            className={`text-xl ${isMissingFirstName || isMissingLastName ? "text-red-500 font-semibold" : "text-gray-700"}`}
          >
            {firstName && lastName
              ? `${firstName} ${lastName}`
              : "Required - Not provided"}
          </p>
          {(isMissingFirstName || isMissingLastName) && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">
            {profileLabels.birth_city}, {profileLabels.birth_country}
          </p>
          <p
            className={`text-xl ${isMissingBirthInfo ? "text-red-500 font-semibold" : "text-gray-700"}`}
          >
            {birth_city && birth_country
              ? `${birth_city}, ${birth_country}`
              : "Required - Not provided"}
          </p>
          {isMissingBirthInfo && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">
            {profileLabels.passport_id_number}
          </p>
          <p
            className={`text-xl ${isMissingPassportId ? "text-red-500 font-semibold" : "text-gray-700"}`}
          >
            {passport_id_number || "Required - Not provided"}
          </p>
          {isMissingPassportId && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">Identity Document</p>
          <p
            className={`text-xl ${isMissingDocument ? "text-red-500 font-semibold" : "text-gray-700"}`}
          >
            {uploadedDocument
              ? "Uploaded"
              : existingFiles.includes("proof_of_id")
                ? "Already uploaded"
                : "Required - Not uploaded"}
          </p>
          {isMissingDocument && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.profilePhoto}</p>
          <p
            className={`text-xl ${!photoUploaded ? "text-red-500 font-semibold" : "text-gray-700"}`}
          >
            {photoUploaded ? "Uploaded" : "Required - Not uploaded"}
          </p>
          {!photoUploaded && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default BasicInfoSection;
