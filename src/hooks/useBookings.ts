import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Database } from "@/integrations/supabase/types";

// Define booking types
type BookingStatus = Database["public"]["Enums"]["booking_status"];

export interface Booking {
  id: string;
  charter_id: string | null;
  skipper_id: string | null;
  trip_id?: string | null;
  status: BookingStatus | null;
  budget: number | null;
  created_at: string | null;
  updated_at: string | null;
  charter_name?: string;
  skipper_name?: string;
  boat_type?: string | null;
  boat_length?: number | null;
  vessel_name?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  starting_marina?: string | null;
  guests?: number | null;
  optional_note?: string | null;
  expiry_date?: string | null;
  guest_contact_info?: string | null;
}

interface CreateBookingParams {
  charter_id?: string;
  skipper_id: string;
  trip_id?: string;
  budget?: number;
}

export function useBookings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all bookings on mount
  useEffect(() => {
    if (user) {
      loadBookings();
    }
  }, [user]);

  const loadBookings = async () => {
    const data = await fetchBookings();
    setBookings(data);
  };

  const getSkipperRequested = (skipperId: string) => {
    return bookings.filter(
      (b) => b.skipper_id === skipperId && b.status === "pending"
    );
  };

  const getSkipperConfirmed = (skipperId: string) => {
    return bookings.filter(
      (b) => b.skipper_id === skipperId && b.status === "confirmed"
    );
  };

  const acceptBooking = async (bookingId: string) => {
    const success = await updateBookingStatus(bookingId, "confirmed");
    if (success) {
      await loadBookings();
    }
  };

  /**
   * Create a new booking request
   */
  const createBooking = async (params: CreateBookingParams) => {
    if (!user) {
      setError("You must be logged in to create a booking");
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from("bookings")
        .insert({
          charter_id: params.charter_id || user.id,
          skipper_id: params.skipper_id,
          trip_id: params.trip_id,
          budget: params.budget || 0,
          status: "pending",
        })
        .select()
        .single();

      if (error) {
        console.error("Error creating booking:", error);
        setError(error.message);
        toast({
          title: "Error",
          description: "Failed to create booking request. Please try again.",
          variant: "destructive",
        });
        return null;
      }

      toast({
        title: "Success",
        description: "Booking request created successfully!",
      });

      await loadBookings();
      return data;
    } catch (err) {
      console.error("Unexpected error creating booking:", err);
      setError("An unexpected error occurred");
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Update a booking status
   */
  const updateBookingStatus = async (
    bookingId: string,
    status: BookingStatus
  ) => {
    if (!user) {
      setError("You must be logged in to update a booking");
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status })
        .eq("id", bookingId)
        .single();

      if (error) {
        console.error("Error updating booking status:", error);
        setError(error.message);
        toast({
          title: "Error",
          description: "Failed to update booking status. Please try again.",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Success",
        description: `Booking ${status} successfully!`,
      });

      return true;
    } catch (err) {
      console.error("Unexpected error updating booking:", err);
      setError("An unexpected error occurred");
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Fetch bookings for the current user
   */
  const fetchBookings = async (status?: BookingStatus, isCharter = false) => {
    if (!user) {
      setError("You must be logged in to fetch bookings");
      return [];
    }

    setIsLoading(true);
    setError(null);

    try {
      let query = supabase
        .from("bookings")
        .select("*")
        .eq(isCharter ? "charter_id" : "skipper_id", user.id);

      if (status) {
        query = query.eq("status", status);
      }

      const { data: bookingsData, error } = await query;

      if (error) {
        console.error("Error fetching bookings:", error);
        setError(error.message);
        return [];
      }

      const uniqueCharterIds = [...new Set(bookingsData.map((b) => b.charter_id))];
      const uniqueSkipperIds = [...new Set(bookingsData.map((b) => b.skipper_id))];

      const { data: charters, error: chartersError } = await supabase
        .from("users")
        .select("id, name")
        .in("id", uniqueCharterIds);

      if (chartersError) {
        console.error("Error fetching charter details:", chartersError);
      }

      const { data: skippers, error: skippersError } = await supabase
        .from("users")
        .select("id, name")
        .in("id", uniqueSkipperIds);

      if (skippersError) {
        console.error("Error fetching skipper details:", skippersError);
      }

      const charterMap = new Map(charters?.map((c) => [c.id, c]) || []);
      const skipperMap = new Map(skippers?.map((s) => [s.id, s]) || []);

      const enrichedBookings = bookingsData.map((booking) => ({
        ...booking,
        charter_name: charterMap.get(booking.charter_id)?.name,
        skipper_name: skipperMap.get(booking.skipper_id)?.name,
      }));

      return enrichedBookings;
    } catch (err) {
      console.error("Unexpected error fetching bookings:", err);
      setError("An unexpected error occurred");
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return {
    bookings,
    createBooking,
    updateBookingStatus,
    fetchBookings,
    getSkipperRequested,
    getSkipperConfirmed,
    acceptBooking,
    isLoading,
    error,
  };
}