// @ts-nocheck

import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { User } from "@/types";

interface ProfileStatusSectionProps {
  user: User;
}

const ProfileStatusSection = ({ user }: ProfileStatusSectionProps) => {
  return (
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium">Profile Status</p>
      <Badge variant={user.profile_complete ? "success" : "outline"} className="flex items-center gap-1">
        {user.profile_complete ? (
          <>
            <Check className="h-3 w-3" /> Complete
          </>
        ) : (
          "Incomplete"
        )}
      </Badge>
    </div>
  );
};

export default ProfileStatusSection;
