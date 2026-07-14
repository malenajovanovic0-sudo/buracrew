import { CrewMember } from "@/components/dashboard/crew-search/mockData";
import { Button } from "@/components/ui/button";
import { Award, CreditCard, Languages, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

interface CrewProps {
  crew: CrewMember;
  showFullProfile?: boolean;
  fromHomePage?: boolean;
}

const CrewCard = ({ crew, showFullProfile = false, fromHomePage = false }: CrewProps) => {
  const nameParts = crew.name.split(' ');
  const firstName = nameParts[0];
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
  const initials = (firstName[0] ?? '') + (lastName[0] ?? '');

  const [photoUrl, setPhotoUrl] = useState<string | null>(crew.avatar || null);

  useEffect(() => {
    setPhotoUrl(crew.avatar || null);
  }, [crew.avatar]);

  const targetPath = fromHomePage ? "/login" : `/skipper/${crew.BURA_ID}`;
  const linkState = crew.unavailabilityWarning ? { unavailabilityWarning: crew.unavailabilityWarning } : undefined;

  return (
    <Link to={targetPath} state={linkState} className="block group">
      <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 h-full">
        <div className="relative p-6 flex flex-col items-center">
          <div className="w-28 h-28 rounded-full overflow-hidden mb-4 border-4 border-white ring-2 ring-ocean-100 group-hover:ring-ocean-300 transition-all">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={crew.name}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                onError={() => setPhotoUrl(null)}
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full bg-ocean-100 flex items-center justify-center text-ocean-700 text-2xl font-semibold uppercase">
                {initials}
              </div>
            )}
          </div>

          <h3 className="text-xl font-semibold text-navy-900 mb-1 text-center group-hover:text-ocean-700 transition-colors">
            {firstName} {lastName}
          </h3>
          <p className="text-ocean-600 font-medium mb-3">
            {crew.roles?.join(" / ") || crew.role}
          </p>

          {crew.skipper_license && (
            <div className="flex items-center text-gray-600 text-sm mb-2">
              <Award className="h-4 w-4 mr-1" />
              <span>{crew.skipper_license}</span>
            </div>
          )}

          <div className="flex items-center text-gray-600 text-sm mb-2">
            <CreditCard className="h-4 w-4 mr-1" />
            <span className="font-mono">Bura-id: {crew.BURA_ID}</span>
          </div>

          {crew.spoken_languages && crew.spoken_languages.length > 0 && (
            <div className="flex items-start text-gray-600 text-sm mb-2">
              <Languages className="h-4 w-4 mr-1 mt-1" />
              <div className="flex flex-wrap gap-2">
                {crew.spoken_languages.slice(0, 3).map((lang, idx) => (
                  <span key={idx} className="bg-gray-100 px-2 py-0.5 rounded text-xs">
                    {lang}
                  </span>
                ))}
                {crew.spoken_languages.length > 3 && (
                  <span className="text-xs text-gray-400 mt-0.5">+{crew.spoken_languages.length - 3}</span>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center text-sm text-gray-600 mb-5">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{crew.city}, {crew.country_of_residence}</span>
          </div>

          <div className="flex items-center text-sm text-gray-600 mb-5">
            <span>{crew.years_experience} years exp.</span>
          </div>

          <div className="w-full">
            <Button className="w-full border border-navy-300 bg-white text-navy-700 group-hover:bg-navy-50 rounded-xl pointer-events-none">
              View Profile
            </Button>
          </div>
        </div>

        {showFullProfile && (
          <div className="p-6 border-t border-gray-100 bg-gray-50">
            {/* Additional profile information would be here */}
          </div>
        )}
      </div>
    </Link>
  );
};

export default CrewCard;

