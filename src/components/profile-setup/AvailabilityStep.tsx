import { useState, useEffect } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { CalendarIcon, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface AvailabilityStepProps {
  availableDates: Date[];
  setAvailableDates: (dates: Date[]) => void;
  setIsValid: (isValid: boolean) => void;
}

const AvailabilityStep = ({
  availableDates,
  setAvailableDates,
  setIsValid,
}: AvailabilityStepProps) => {
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();

  // Validate form when dates change
  useEffect(() => {
    const isValid = startDate !== undefined && endDate !== undefined;
    setIsValid(isValid);
  }, [startDate, endDate, setIsValid]);

  // Update available dates when start or end date changes
  const updateAvailableDates = (
    start: Date | undefined,
    end: Date | undefined
  ) => {
    if (start && end) {
      const newAvailableDates: Date[] = [];
      const currentDate = new Date(start);

      while (currentDate <= end) {
        newAvailableDates.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
      }

      setAvailableDates(newAvailableDates);
    }
  };

  // Handle start date change
  const handleStartDateChange = (date: Date | undefined) => {
    setStartDate(date);
    updateAvailableDates(date, endDate);
  };

  // Handle end date change
  const handleEndDateChange = (date: Date | undefined) => {
    setEndDate(date);
    updateAvailableDates(startDate, date);
  };

  useEffect(() => {
    if (availableDates.length > 0) {
      setStartDate(availableDates[0]);
      setEndDate(availableDates[availableDates.length - 1]);
    }
  }, [availableDates]);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">Availability</h2>

      <p className="text-sm text-gray-500 mb-4">
        Fields marked with * are required.
      </p>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="text-blue-500 h-5 w-5 mt-0.5 flex-shrink-0" />
        <p className="text-blue-700 text-sm">
          Please select the first and last day of the season you are available
          to work. You'll be able to mark specific unavailable dates within this
          range after logging in.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Start Date Selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Season Start Date *</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left h-12 border-2 rounded-xl",
                  !startDate && "text-muted-foreground",
                  startDate ? "border-primary" : "border-gray-300"
                )}
              >
                {startDate ? (
                  <span className="px-2 py-1 border border-gray-300 rounded">
                    {format(startDate, "MMMM d, yyyy")}
                  </span>
                ) : (
                  "Select start date"
                )}
                <CalendarIcon className="ml-auto h-5 w-5 opacity-70" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto p-0"
              align="start"
              sideOffset={4}
              style={{ zIndex: 9999, backgroundColor: "white" }}
            >
              <Calendar
                mode="single"
                selected={startDate}
                onSelect={handleStartDateChange}
                initialFocus
                disabled={(date) => date < new Date()}
                className="bg-white pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* End Date Selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Season End Date *</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left h-12 border-2 rounded-xl",
                  !endDate && "text-muted-foreground",
                  endDate ? "border-primary" : "border-gray-300"
                )}
              >
                {endDate ? (
                  <span className="px-2 py-1 border border-gray-300 rounded">
                    {format(endDate, "MMMM d, yyyy")}
                  </span>
                ) : (
                  "Select end date"
                )}
                <CalendarIcon className="ml-auto h-5 w-5 opacity-70" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto p-0"
              align="start"
              sideOffset={4}
              style={{ zIndex: 9999, backgroundColor: "white" }}
            >
              <Calendar
                mode="single"
                selected={endDate}
                onSelect={handleEndDateChange}
                initialFocus
                disabled={(date) =>
                  (startDate && date < startDate) || date < new Date()
                }
                className="bg-white pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {availableDates.length > 0 && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="text-lg font-medium text-green-800">
            Selected Season
          </h3>
          <p className="text-green-700">
            {startDate && endDate ? (
              <span className="flex items-center gap-2">
                From{" "}
                <span className="font-semibold px-2 py-1 border border-green-300 rounded">
                  {format(startDate, "MMMM d, yyyy")}
                </span>
                to{" "}
                <span className="font-semibold px-2 py-1 border border-green-300 rounded">
                  {format(endDate, "MMMM d, yyyy")}
                </span>
              </span>
            ) : (
              "Please select both start and end dates"
            )}
          </p>
          <p className="text-sm text-green-600 mt-1">
            Total days: {availableDates.length}
          </p>
        </div>
      )}
    </div>
  );
};

export default AvailabilityStep;
