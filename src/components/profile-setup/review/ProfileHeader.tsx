import { Camera } from "lucide-react";
import { useEffect, useState } from "react";
import { getProfilePhotoUrl } from "@/integrations/supabase/util/skipper";
import { useAuth } from "@/contexts/AuthContext";

interface ProfileHeaderProps {
  firstName: string;
  lastName: string;
  selectedRoles: string[];
  roles: { id: string; label: string }[];
  profilePhoto: File | null | string;
}

const ProfileHeader = ({
  firstName,
  lastName,
  selectedRoles,
  roles,
  profilePhoto,
}: ProfileHeaderProps) => {
  const { user } = useAuth();
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    const loadProfilePhoto = async () => {
      // Handle file object (new uploaded photo)
      if (profilePhoto instanceof File) {
        const url = URL.createObjectURL(profilePhoto);
        setPhotoUrl(url);
        return;
      }

      // Handle string filename from database or get from user's profile
      const photoPath =
        typeof profilePhoto === "string"
          ? profilePhoto
          : user?.id
          ? `${user.id}/profile_photo`
          : null;
      if (photoPath) {
        try {
          const url = await getProfilePhotoUrl(photoPath);
          if (url) {
            setPhotoUrl(url);
          }
        } catch (error) {
          console.error("Error loading profile photo:", error);
        }
      }
    };

    loadProfilePhoto();

    // Cleanup function to revoke object URLs
    return () => {
      if (photoUrl && photoUrl.startsWith("blob:")) {
        URL.revokeObjectURL(photoUrl);
      }
    };
  }, [profilePhoto, user?.id]);

  return (
    <div className="flex items-center space-x-6 mb-6">
      <div className="w-24 h-24 bg-gray-100 rounded-full overflow-hidden flex items-center justify-center">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={`${firstName} ${lastName}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <Camera className="h-8 w-8 text-gray-400" />
        )}
      </div>
      <div>
        <h3 className="text-2xl font-medium">
          {firstName} {lastName}
        </h3>
        <p className="text-muted-foreground">
          {selectedRoles.length > 0
            ? selectedRoles
                .map((role) => roles.find((r) => r.id === role)?.label)
                .join(", ")
            : "No roles selected"}
        </p>
      </div>
    </div>
  );
};

export default ProfileHeader;
