import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Save, Calendar as CalendarIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { updateSkipperInfo } from "@/integrations/supabase/util/skipper";
import { format, addDays, isAfter, isBefore } from "date-fns";

interface AvailabilitySectionProps {
  onSave?: () => void;
  className?: string;
}

const AvailabilitySection = ({
  onSave,
  className = "",
}: AvailabilitySectionProps) => {
  const { user } = useAuth();

  // Date range interface
  interface DateRange {
    start: Date;
    end: Date;
  }

  // Availability state - now using ranges
  const [availableRanges, setAvailableRanges] = useState<DateRange[]>([]);
  const [unavailableRanges, setUnavailableRanges] = useState<DateRange[]>([]);

  // Range selection state
  const [initialDate, setInitialDate] = useState<Date | null>(null);
  const [rangeStart, setRangeStart] = useState<Date | null>(null);
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null);
  const [selectionState, setSelectionState] = useState<
    "none" | "start" | "preview"
  >("none");

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeCalendar, setActiveCalendar] = useState<
    "available" | "unavailable"
  >("available");

  // Load existing data on component mount
  useEffect(() => {
    if (!user?.id) return;

    const loadUserData = async () => {
      setIsLoading(true);
      try {
        // Load skipper info data
        const { getSkipperInfoById } = await import(
          "@/integrations/supabase/util/skipper"
        );
        const skipperInfo = await getSkipperInfoById(user.id);

        if (skipperInfo) {
          // Convert individual dates to single-day ranges for backward compatibility
          const availableDates = (skipperInfo.available_dates || []).map(
            (d: string) => new Date(d)
          );
          const unavailableDates = (skipperInfo.unavailable_dates || []).map(
            (d: string) => new Date(d)
          );

          setAvailableRanges(
            availableDates.map((date) => ({ start: date, end: date }))
          );
          setUnavailableRanges(
            unavailableDates.map((date) => ({ start: date, end: date }))
          );
        }
      } catch (error) {
        console.error("Error loading availability:", error);
        toast.error("Failed to load availability information");
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [user?.id]);

  // Helper function to generate date range
  const generateDateRange = (start: Date, end: Date): Date[] => {
    const dates: Date[] = [];
    const currentDate = new Date(start);
    const endDate = new Date(end);

    while (currentDate <= endDate) {
      dates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return dates;
  };

  // Helper function to get all dates from ranges
  const getAllDatesFromRanges = (ranges: DateRange[]): Date[] => {
    return ranges.flatMap((range) => generateDateRange(range.start, range.end));
  };

  // Helper function to format date range for display
  const formatDateRange = (range: DateRange): string => {
    if (range.start.toDateString() === range.end.toDateString()) {
      return format(range.start, "MMM dd, yyyy");
    }
    return `${format(range.start, "MMM dd, yyyy")} - ${format(range.end, "MMM dd, yyyy")}`;
  };

  const handleSave = async () => {
    if (!user?.id) {
      toast.error("User not found");
      return;
    }

    setIsSaving(true);
    try {
      // Helper function to format dates
      const toYMD = (d: Date) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
      };

      // Convert ranges back to individual dates for storage
      const availableDates = availableRanges.flatMap((range) =>
        generateDateRange(range.start, range.end)
      );
      const unavailableDates = unavailableRanges.flatMap((range) =>
        generateDateRange(range.start, range.end)
      );

      // Prepare the data for saving to skipper_info
      const availabilityData = {
        id: user.id,
        available_dates: availableDates.map(toYMD),
        unavailable_dates: unavailableDates.map(toYMD),
      };

      // Update skipper info
      await updateSkipperInfo(availabilityData);

      toast.success("Availability updated successfully!");
      onSave?.();
    } catch (error) {
      console.error("Error saving availability:", error);
      toast.error("Failed to save availability");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDateSelect = (date: Date | undefined) => {
    console.log("Selected date:", date);
    if (!date) {
      console.log("Date is undefined, ignoring click");
      return;
    }

    switch (selectionState) {
      case "none":
        // State 1: No initial date selected, select start of range
        setInitialDate(date);
        setRangeStart(date);
        setRangeEnd(null);
        setSelectionState("start");
        break;

      case "start":
        // State 2: Start selected, now select end of range
        if (initialDate) {
          // Use initial date as anchor - if clicked date is before initial, it becomes start
          if (isBefore(date, initialDate)) {
            setRangeStart(date);
            setRangeEnd(initialDate);
          } else {
            // If clicked date is after initial, it becomes end
            setRangeStart(initialDate);
            setRangeEnd(date);
          }
          setSelectionState("preview");
        }
        break;

      case "preview":
        // State 3: Range preview shown
        if (rangeStart && rangeEnd) {
          console.log(date.toDateString(), rangeEnd.toDateString());
          // If clicking on the same end date, confirm and add the range
          if (date.toDateString() === rangeEnd.toDateString()) {
            const newRange: DateRange = { start: rangeStart, end: rangeEnd };

            if (activeCalendar === "available") {
              setAvailableRanges((prev) => [...prev, newRange]);
            } else {
              setUnavailableRanges((prev) => [...prev, newRange]);
            }

            // Reset selection state
            setInitialDate(null);
            setRangeStart(null);
            setRangeEnd(null);
            setSelectionState("none");
            toast.success(
              `${activeCalendar === "available" ? "Available" : "Unavailable"} range added!`
            );
          } else {
            // If clicking somewhere else, use initial date as anchor
            if (initialDate) {
              if (isBefore(date, initialDate)) {
                setRangeStart(date);
                setRangeEnd(initialDate);
              } else {
                setRangeStart(initialDate);
                setRangeEnd(date);
              }
            }
            // Stay in preview state
          }
        }
        break;
    }
  };

  const cancelRangeSelection = () => {
    setInitialDate(null);
    setRangeStart(null);
    setRangeEnd(null);
    setSelectionState("none");
  };

  const clearRanges = (type: "available" | "unavailable") => {
    if (type === "available") {
      setAvailableRanges([]);
    } else {
      setUnavailableRanges([]);
    }
    // Also clear any active selection
    cancelRangeSelection();
  };

  const removeRange = (type: "available" | "unavailable", index: number) => {
    if (type === "available") {
      setAvailableRanges((prev) => prev.filter((_, i) => i !== index));
    } else {
      setUnavailableRanges((prev) => prev.filter((_, i) => i !== index));
    }
  };

  // Get all selected dates for calendar display
  const getSelectedDates = (): Date[] => {
    const ranges =
      activeCalendar === "available" ? availableRanges : unavailableRanges;
    const allDates = getAllDatesFromRanges(ranges);

    // Add preview range if in preview state
    if (selectionState === "preview" && rangeStart && rangeEnd) {
      const previewDates = generateDateRange(rangeStart, rangeEnd);
      allDates.push(...previewDates);
    }

    return allDates;
  };

  if (isLoading) {
    return (
      <div className={cn("space-y-8", className)}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative h-full flex flex-col", className)}>
      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto max-h-[60vh] pr-2 pb-2">
        <div className="space-y-8">
          <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
            Availability
          </h3>

          <p className="text-sm text-gray-500">
            Manage your available and unavailable date ranges. Select date
            ranges by clicking start and end dates, then confirm to add them to
            your availability.
          </p>

          {/* Calendar Type Selector */}
          <div className="flex gap-4">
            <Button
              variant={activeCalendar === "available" ? "default" : "outline"}
              onClick={() => {
                setActiveCalendar("available");
                cancelRangeSelection();
              }}
              className="gap-2 text-black"
            >
              <CalendarIcon size={16} />
              Available Ranges ({availableRanges.length})
            </Button>
            <Button
              variant={activeCalendar === "unavailable" ? "default" : "outline"}
              onClick={() => {
                setActiveCalendar("unavailable");
                cancelRangeSelection();
              }}
              className="gap-2 text-black"
            >
              <CalendarIcon size={16} />
              Unavailable Ranges ({unavailableRanges.length})
            </Button>
          </div>

          {/* Calendar */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-medium">
                {activeCalendar === "available"
                  ? "Available Date Ranges"
                  : "Unavailable Date Ranges"}
              </h4>
              <div className="flex gap-2">
                {selectionState !== "none" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={cancelRangeSelection}
                    className="text-black gap-1"
                  >
                    <X size={14} />
                    Cancel
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => clearRanges(activeCalendar)}
                  className="text-black"
                >
                  Clear All
                </Button>
              </div>
            </div>

            {/* Selection State Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
              {selectionState === "none" && (
                <p className="text-blue-700">
                  <strong>Step 1:</strong> Click on a date to start selecting a
                  range
                </p>
              )}
              {selectionState === "start" && rangeStart && (
                <p className="text-blue-700">
                  <strong>Step 2:</strong> Selected{" "}
                  {format(rangeStart, "MMM dd, yyyy")}. Click another date to
                  complete the range
                </p>
              )}
              {selectionState === "preview" && rangeStart && rangeEnd && (
                <p className="text-green-700">
                  <strong>Step 3:</strong> Range preview:{" "}
                  {formatDateRange({ start: rangeStart, end: rangeEnd })}. Click
                  on the end date again to confirm and add this range
                </p>
              )}
            </div>

            <div className="border rounded-lg p-4">
              <Calendar
                mode="single"
                selected={undefined}
                onSelect={handleDateSelect}
                onDayClick={handleDateSelect}
                className="rounded-md border-0 text-gray-700"
                modifiers={{
                  selected: getSelectedDates(),
                  rangeStart: rangeStart ? [rangeStart] : [],
                  rangeEnd: rangeEnd ? [rangeEnd] : [],
                  rangeMiddle:
                    selectionState === "preview" && rangeStart && rangeEnd
                      ? generateDateRange(rangeStart, rangeEnd).slice(1, -1)
                      : [],
                }}
                modifiersStyles={{
                  selected: { backgroundColor: "#3b82f6", color: "white" },
                  rangeStart: {
                    backgroundColor: "#10b981",
                    color: "white",
                    fontWeight: "bold",
                  },
                  rangeEnd: {
                    backgroundColor: "#10b981",
                    color: "white",
                    fontWeight: "bold",
                  },
                  rangeMiddle: { backgroundColor: "#d1fae5", color: "#065f46" },
                }}
              />
            </div>
          </div>

          {/* Selected Ranges Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium text-green-600">
                Available Ranges ({availableRanges.length})
              </h4>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {availableRanges.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No available ranges selected
                  </p>
                ) : (
                  availableRanges
                    .sort((a, b) => a.start.getTime() - b.start.getTime())
                    .map((range, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between text-sm text-gray-700 bg-green-50 p-2 rounded"
                      >
                        <span>{formatDateRange(range)}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeRange("available", index)}
                          className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                        >
                          <X size={12} />
                        </Button>
                      </div>
                    ))
                )}
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-red-600">
                Unavailable Ranges ({unavailableRanges.length})
              </h4>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {unavailableRanges.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No unavailable ranges selected
                  </p>
                ) : (
                  unavailableRanges
                    .sort((a, b) => a.start.getTime() - b.start.getTime())
                    .map((range, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between text-sm text-gray-700 bg-red-50 p-2 rounded"
                      >
                        <span>{formatDateRange(range)}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeRange("unavailable", index)}
                          className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                        >
                          <X size={12} />
                        </Button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed button outside scrollable area */}
      <div className="absolute bottom-4 right-4 z-10">
        <Button onClick={handleSave} disabled={isSaving} className="gap-2">
          <Save size={16} />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};

export default AvailabilitySection;
