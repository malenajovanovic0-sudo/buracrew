import { Anchor, Navigation } from "lucide-react";
import { format } from "date-fns";
import { SkipperLocation } from "@/components/dashboard/skipper/logbook/types";

interface CurrentLocationInfoProps {
  skipperLocation: SkipperLocation;
}

const CurrentLocationInfo = ({ skipperLocation }: CurrentLocationInfoProps) => {
  if (!skipperLocation) return null;

  return (
    <div className="flex items-start space-x-3 col-span-full">
      <Anchor className="h-5 w-5 text-blue-600 mt-0.5" />
      <div className="space-y-1">
        <p className="text-sm font-medium leading-none">Current Marina</p>
        <p className="text-sm bg-blue-50 p-1.5 rounded border border-blue-100 text-blue-800 fixes">
          {skipperLocation.current_marina}
        </p>
        {skipperLocation.next_destination && (
          <div className="mt-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center">
              <Navigation className="h-3.5 w-3.5 mr-1" />
              Next: {skipperLocation.next_destination}
              {skipperLocation.next_arrival_date && (
                <span className="ml-1">
                  ({format(skipperLocation.next_arrival_date, "MMM d")})
                </span>
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CurrentLocationInfo;
