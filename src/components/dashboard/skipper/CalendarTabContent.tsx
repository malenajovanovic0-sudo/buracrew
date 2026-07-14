import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import AvailabilityCalendar from "@/components/dashboard/AvailabilityCalendar";
import ReadOnlyCalendarView from "@/components/dashboard/availability/ReadOnlyCalendarView";
import TabContentWrapper from "./TabContentWrapper";
import { useAuth } from "@/contexts/AuthContext";
import { getSkipperInfoById } from "@/integrations/supabase/util/skipper";

const CalendarTabContent = () => {
  // using local state instead of context
  const [isEditing, setIsEditing] = useState(false);
  const { user } = useAuth();
  const [unavailableDates, setUnavailableDates] = useState<Date[]>([]);
  const [availableDates, setAvailableDates] = useState<Date[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;

    const normalizeDay = (v: string | Date) => {
      const d = v instanceof Date ? v : new Date(v);
      // normalise 
      return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    };

    const fetchAvailability = async () => {
      setIsLoading(true);
      try {
        const info = await getSkipperInfoById(user.id);

        if (!info) {
          setUnavailableDates([]);
          setAvailableDates([]);
          return;
        }

        // Unavailable
        const unavailRaw = Array.isArray(info.unavailable_dates) ? info.unavailable_dates : [];
        const unavailDates = unavailRaw.map(normalizeDay);

        // Available
        const availRaw = Array.isArray(info.available_dates) ? info.available_dates : [];
        const availDates = availRaw.map(normalizeDay);

        // If any overlap, let unavailable take power so its red
        const unavailSet = new Set(unavailDates.map(d => d.toDateString()));
        const availableOnly = availDates.filter(d => !unavailSet.has(d.toDateString()));

        setUnavailableDates(unavailDates);
        setAvailableDates(availableOnly);
      } catch (e) {
        console.error("Error in fetchAvailability(getSkipperInfoById):", e);
        setUnavailableDates([]);
        setAvailableDates([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAvailability();
  }, [user?.id, isEditing]);

  return (
    <TabContentWrapper
      title="Manage Your Availability"
      description="Set your available dates for potential bookings"
      alternateTitle="Your Availability Calendar"
      alternateDescription="View your current availability calendar"
      isAlternateView={!isEditing}
      hideHeader={false}
    >
      {isEditing ? (
        <AvailabilityCalendar />
      ) : (
        <ReadOnlyCalendarView
          unavailableDates={unavailableDates}
          availableDates={availableDates}
          onManageAvailability={() => setIsEditing(true)}
          isLoading={isLoading}
        />
      )}
    </TabContentWrapper>
  );
};

export default CalendarTabContent;
