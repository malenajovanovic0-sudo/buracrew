import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { CalendarClock } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Skeleton } from "@/components/ui/skeleton";

interface ReadOnlyCalendarViewProps {
  unavailableDates: Date[];
  availableDates?: Date[];
  onManageAvailability: () => void;
  isLoading?: boolean;
}

const ReadOnlyCalendarView = ({
  unavailableDates,
  availableDates,
  onManageAvailability,
  isLoading = false,
}: ReadOnlyCalendarViewProps) => {
  const isMobile = useIsMobile();

  // normalise the dates MM-DD
  const asMD = (d: Date) =>
    `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const unavailableMD = new Set(unavailableDates.map((d) => asMD(new Date(d))));
  const availableMD = new Set((availableDates ?? []).map((d) => asMD(new Date(d))));

  const isUnavailableMD = (day: Date) => unavailableMD.has(asMD(day));
  const isAvailableMD = (day: Date) => !isUnavailableMD(day) && availableMD.has(asMD(day));

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-800">
        <div className="flex items-start gap-4">
          <CalendarClock className="h-6 w-6 text-blue-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm">
              This calendar shows your currently set unavailable dates (in red).
              All other dates are considered available for booking. Click the
              button below to manage your availability.
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <Card className="overflow-hidden w-full">
          <CardContent className="p-6">
            <Skeleton className="w-full h-[400px]" />
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden w-full">
          <CardContent className="p-0">
            <div className="w-full">
              <Calendar
                mode="single"
                selected={undefined}
                onDayClick={() => { }}
                modifiers={{
                  unavailable: isUnavailableMD,
                  available: isAvailableMD,
                }}
                modifiersStyles={{
                  unavailable: {
                    backgroundColor: "rgba(239, 68, 68, 0.1)",
                    color: "#ef4444",
                    fontWeight: "bold",
                  },
                  available: {
                    backgroundColor: "rgba(37, 99, 235, 0.12)",
                    color: "#2563eb",
                    fontWeight: "bold",
                  },
                }}
                className="border-0 w-full p-4"
                numberOfMonths={isMobile ? 1 : 3}
                showOutsideDays
                disabled={false}
                disableNavigation={false}
                classNames={{ table: "w-full" }}
              />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-center">
        <Button
          onClick={onManageAvailability}
          className="bg-red-600 hover:bg-red-700"
          disabled={isLoading}
        >
          {isLoading ? "Loading..." : "Manage My Availability"}
        </Button>
      </div>
    </div>
  );
};

export default ReadOnlyCalendarView;
