
import { profileLabels } from "../constants";

interface ProfessionalInfoSectionProps {
  selectedRoles: string[];
  roles: { id: string; label: string }[];
  selectedLocations: string[];
  yearsExperience: string;
  previousCompanies: string;
  insurancePolicy?: File | null;
  hasInsurance?: boolean;
  insuranceExpiry?: Date | null;
}

const ProfessionalInfoSection = ({
  selectedRoles,
  roles,
  selectedLocations,
  yearsExperience,
  previousCompanies,
  insurancePolicy,
  hasInsurance,
  insuranceExpiry,
}: ProfessionalInfoSectionProps) => {
  // Check if required fields are missing
  const isMissingRoles = selectedRoles.length === 0;
  const isMissingLocations = selectedLocations.length === 0;
  const isMissingYearsExperience = !yearsExperience;
  // Previous Companies is optional, not required
  return (
    <div className="rounded-xl border-2 border-gray-200 bg-card shadow-sm overflow-hidden mb-6">
      <div className="p-5 border-b-2 border-gray-200 bg-gray-50">
        <h3 className="text-xl font-semibold text-black">Professional Information</h3>
      </div>
      <div className="p-5 space-y-4">
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.roles}</p>
          <p className={`text-xl ${isMissingRoles ? 'text-red-500 font-semibold' : 'text-gray-700'}`}>
            {selectedRoles.length > 0 
              ? selectedRoles.map(role => roles.find(r => r.id === role)?.label).join(", ")
              : "Required - No roles selected"}
          </p>
          {isMissingRoles && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.yearsExperience}</p>
          <p className={`text-xl ${isMissingYearsExperience ? 'text-red-500 font-semibold' : 'text-gray-700'}`}>
            {yearsExperience || "Required - Not specified"}
          </p>
          {isMissingYearsExperience && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.previousCompanies}</p>
          <p className="text-xl text-gray-700">
            {previousCompanies || "Not specified (Optional)"}
          </p>
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.workLocations}</p>
          <p className={`text-xl ${isMissingLocations ? 'text-red-500 font-semibold' : 'text-gray-700'}`}>
            {selectedLocations.length > 0 ? selectedLocations.join(", ") : "Required - No locations selected"}
          </p>
          {isMissingLocations && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">Insurance Policy</p>
          {hasInsurance ? (
            <div className="space-y-2">
              <p className="text-xl text-gray-700">Has insurance policy</p>
              {insurancePolicy && (
                <p className="text-base text-gray-600">
                  Uploaded file: {insurancePolicy.name}
                </p>
              )}
              {insuranceExpiry && (
                <p className="text-base text-gray-600">
                  Expires on: {insuranceExpiry.toLocaleDateString()}
                </p>
              )}
            </div>
          ) : (
            <p className="text-xl text-gray-700">Will generate insurance with BuraCrew</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfessionalInfoSection;
