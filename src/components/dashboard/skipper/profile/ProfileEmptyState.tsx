
import { User as UserIcon } from "lucide-react";
import { CardContent } from "@/components/ui/card";

const ProfileEmptyState = () => {
  return (
    <CardContent>
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <UserIcon className="h-12 w-12 text-muted-foreground opacity-50 mb-3" />
        <h3 className="text-lg font-medium">Profile not completed</h3>
        <p className="text-muted-foreground mt-1">
          Please complete your profile setup to see your information here.
        </p>
      </div>
    </CardContent>
  );
};

export default ProfileEmptyState;
