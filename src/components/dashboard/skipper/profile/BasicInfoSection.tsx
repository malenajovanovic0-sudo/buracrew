// @ts-nocheck
import {
  User as UserIcon,
  Mail,
  Phone,
  CreditCard,
  MapPin,
} from "lucide-react";
import { User } from "@/types";
import { SkipperLocation } from "@/components/dashboard/skipper/logbook/types";
import CurrentLocationInfo from "./CurrentLocationInfo";

interface BasicInfoSectionProps {
  user: User;
  skipperLocation: SkipperLocation | null;
}

const BasicInfoSection = ({ user, skipperLocation }: BasicInfoSectionProps) => {
  return (
    <div className="space-y-3">
      <h3 className="text-md font-medium">Basic Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {skipperLocation && (
          <CurrentLocationInfo skipperLocation={skipperLocation} />
        )}

        <div className="flex items-start space-x-3">
          <UserIcon className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Name</p>
            <p className="text-sm text-muted-foreground">{user.name}</p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Email</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        {user.BURA_ID && (
          <div className="flex items-start space-x-3">
            <CreditCard className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">
                BURA-ID Number
              </p>
              <p className="text-sm font-mono bg-gray-50 px-2 py-1 rounded border">
                {user.BURA_ID}
              </p>
            </div>
          </div>
        )}

        {user.phone_number && (
          <div className="flex items-start space-x-3">
            <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">Phone</p>
              <p className="text-sm text-muted-foreground">
                {user.phone_number}
              </p>
            </div>
          </div>
        )}

        {user.birth_place && (
          <div className="flex items-start space-x-3">
            <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">Place of Birth</p>
              <p className="text-sm text-muted-foreground">
                {user.birth_place}
              </p>
            </div>
          </div>
        )}

        {user.location && (
          <div className="flex items-start space-x-3">
            <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">
                Current Location
              </p>
              <p className="text-sm text-muted-foreground">{user.location}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BasicInfoSection;
