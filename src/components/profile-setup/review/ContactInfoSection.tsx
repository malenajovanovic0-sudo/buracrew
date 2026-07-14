
import { profileLabels } from "../constants";

interface ContactInfoSectionProps {
  street: string;
  currentCity: string;
  currentCountry: string;
  phone: string;
  whatsapp: string;
}

const ContactInfoSection = ({
  street,
  currentCity,
  currentCountry,
  phone,
  whatsapp,
}: ContactInfoSectionProps) => {
  // Check if required fields are missing
  const isMissingLocation = !currentCity || !currentCountry;
  const isMissingPhone = !phone;
  return (
    <div className="rounded-xl border-2 border-gray-200 bg-card shadow-sm overflow-hidden mb-6">
      <div className="p-5 border-b-2 border-gray-200 bg-gray-50">
        <h3 className="text-xl font-semibold text-black">Contact Information</h3>
      </div>
      <div className="p-5 space-y-4">
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.street}</p>
          <p className={`text-xl ${isMissingLocation ? 'text-red-500 font-semibold' : 'text-gray-700'}`}>
            {street && currentCity && currentCountry 
              ? `${street}, ${currentCity}, ${currentCountry}` 
              : street 
                ? `${street}, ${currentCity || 'Required - City missing'}, ${currentCountry || 'Required - Country missing'}` 
                : `${street || 'Street'}, ${currentCity || 'Required - City missing'}, ${currentCountry || 'Required - Country missing'}`}
          </p>
          {isMissingLocation && (
            <p className="text-sm text-red-500">* City and Country are required fields</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.phone}</p>
          <p className={`text-xl ${isMissingPhone ? 'text-red-500 font-semibold' : 'text-gray-700'}`}>
            {phone || "Required - Not provided"}
          </p>
          {isMissingPhone && (
            <p className="text-sm text-red-500">* Required field</p>
          )}
        </div>
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.whatsapp}</p>
          <p className="text-xl text-gray-700">{whatsapp || phone || "Not provided"}</p>
        </div>
      </div>
    </div>
  );
};

export default ContactInfoSection;
