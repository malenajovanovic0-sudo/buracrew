
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { User } from "@/types";

interface AvailabilitySectionProps {
  user: User;
}

const AvailabilitySection = ({ user }: AvailabilitySectionProps) => {
  return (
    <div className="space-y-3">
      <h3 className="text-md font-medium">Availability</h3>
      <div className="flex items-start space-x-3">
        <CalendarIcon className="h-5 w-5 text-muted-foreground mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-medium leading-none">Available Period</p>
          
          {user.available_dates && user.available_dates.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground">
                {user.available_dates.length > 1 ? (
                  <>
                    {format(new Date(user.available_dates[0]), "MMM d, yyyy")} - 
                    {format(new Date(user.available_dates[user.available_dates.length - 1]), "MMM d, yyyy")}
                  </>
                ) : (
                  format(new Date(user.available_dates[0]), "MMM d, yyyy")
                )}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Total: {user.available_dates.length} days
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground italic">No availability set</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AvailabilitySection;
