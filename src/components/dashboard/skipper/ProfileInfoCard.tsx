import { useAuth } from "@/contexts/AuthContext";
import { useLogbook } from "@/contexts/LogbookContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { User } from "@/types";

import ProfileEmptyState from "./profile/ProfileEmptyState";
import BasicInfoSection from "./profile/BasicInfoSection";
import ProfessionalInfoSection from "./profile/ProfessionalInfoSection";
import AvailabilitySection from "./profile/AvailabilitySection";
import ProfileStatusSection from "./profile/ProfileStatusSection";
import PersonalPreferencesSection from "./profile/PersonalPreferencesSection";
import AdditionalInfoSection from "./profile/AdditionalInfoSection";

interface ProfileInfoCardProps {
  user: User;
}

const ProfileInfoCard = ({ user }: ProfileInfoCardProps) => {
  const { getCurrentLocation } = useLogbook();
  const skipperLocation = getCurrentLocation();

  // console.log("ProfileInfoCard rendering with user data:", user);
  // console.log("User preferences:", user.preferences);
  // console.log("Professional info - roles:", user.roles);
  // console.log("Professional info - work locations:", user.work_locations);

  // Set default preferences if not available
  const userPreferences = user.preferences
    ? {
        isSmoker:
          user.preferences.is_smoker !== undefined
            ? user.preferences.is_smoker
            : false,
        allowsKids:
          user.preferences.allows_kids !== undefined
            ? user.preferences.allows_kids
            : false,
        allowsPets:
          user.preferences.allows_pets !== undefined
            ? user.preferences.allows_pets
            : false,
        lgbtqFriendly:
          user.preferences.lgbtq_friendly !== undefined
            ? user.preferences.lgbtq_friendly
            : false,
        hasVisibleTattoos:
          user.preferences.has_visible_tattoos !== undefined
            ? user.preferences.has_visible_tattoos
            : false,
      }
    : {
        isSmoker: false,
        allowsKids: false,
        allowsPets: false,
        lgbtqFriendly: false,
        hasVisibleTattoos: false,
      };

  // Check if basic profile data exists
  const hasProfileData =
    user.roles?.length > 0 ||
    user.work_locations?.length > 0 ||
    user.skipper_license ||
    user.available_dates?.length > 0;

  if (!hasProfileData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <ProfileEmptyState />
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden shadow-md">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-sky-50">
        <CardTitle>Profile Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 pt-5">
        {/* Basic Info */}
        <BasicInfoSection user={user} skipperLocation={skipperLocation} />

        <Separator />

        {/* Professional Info */}
        <ProfessionalInfoSection user={user} />

        <Separator />

        {/* Availability */}
        <AvailabilitySection user={user} />

        <Separator />

        {/* Personal Preferences */}
        <PersonalPreferencesSection preferences={userPreferences} />

        <Separator />

        {/* Additional Info */}
        <AdditionalInfoSection user={user} />

        <Separator />

        {/* Status */}
        <ProfileStatusSection user={user} />
      </CardContent>
    </Card>
  );
};

export default ProfileInfoCard;
