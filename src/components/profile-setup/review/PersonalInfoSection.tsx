
import { profileLabels } from "../constants";
import { Check, X } from "lucide-react";

interface PersonalInfoSectionProps {
  spokenLanguages: string[];
  bookingPartners?: string[];
  educationLevel: string;
  isSmoker: "yes" | "no";
  allowsKids: "yes" | "no";
  allowsPets: "yes" | "no";
  lgbtqFriendly: "yes" | "no";
  hasVisibleTattoos: "yes" | "no";
}

const PersonalInfoSection = ({
  spokenLanguages,
  bookingPartners = [],
  educationLevel,
  isSmoker,
  allowsKids,
  allowsPets,
  lgbtqFriendly,
  hasVisibleTattoos,
}: PersonalInfoSectionProps) => {
  const PreferenceItem = ({ label, value }: { label: string; value: "yes" | "no" }) => {
    const isYes = value === "yes";
    return (
      <div className="flex items-center gap-2 p-1.5 border rounded-full bg-gray-50 text-sm">
        {isYes ? (
          <Check className="h-4 w-4 text-green-500" />
        ) : (
          <X className="h-4 w-4 text-red-500" />
        )}
        <span>{label}</span>
      </div>
    );
  };

  return (
    <div className="rounded-xl border-2 border-gray-200 bg-card shadow-sm overflow-hidden mb-6">
      <div className="p-5 border-b-2 border-gray-200 bg-gray-50">
        <h3 className="text-xl font-semibold text-black">Personal Information</h3>
      </div>
      <div className="p-5 space-y-4">
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.spokenLanguages}</p>
          {spokenLanguages.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {spokenLanguages.map((language, index) => (
                <span key={index} className="px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-blue-700 text-base">
                  {language}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xl text-gray-700">Not provided</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.bookingPartners}</p>
          {bookingPartners.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {bookingPartners.map((partner, index) => (
                <span key={index} className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-amber-800 text-base">
                  {partner}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xl text-gray-700">Not provided</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.educationLevel}</p>
          <p className="text-xl text-gray-700">{educationLevel || "Not provided"}</p>
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">Preferences</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 mt-1">
            <PreferenceItem label={profileLabels.isSmoker} value={isSmoker} />
            <PreferenceItem label={profileLabels.allowsKids} value={allowsKids} />
            <PreferenceItem label={profileLabels.allowsPets} value={allowsPets} />
            <PreferenceItem label={profileLabels.lgbtqFriendly} value={lgbtqFriendly} />
            <PreferenceItem label={profileLabels.hasVisibleTattoos} value={hasVisibleTattoos} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalInfoSection;
