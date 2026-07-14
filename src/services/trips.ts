// @ts-nocheck
import { supabase } from "@/integrations/supabase/client";
import { Trip } from "@/types";
import { VesselType, Coordinates } from "@/types";

export const getTrips = async (skipperId: string): Promise<Trip[]> => {
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("user_id", skipperId)
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Error fetching trips:", error);
    throw error;
  }

  return data.map((trip) => ({
    id: trip.id,
    name: trip.name,
    startDate: new Date(trip.start_date),
    endDate: new Date(trip.end_date),
    startingMarina: trip.starting_marina,
    endingMarina: trip.ending_marina,
    vesselType: trip.vessel_type as VesselType,
    vesselName: trip.vessel_name,
    vesselLength: trip.vessel_length,
    price: trip.price,
    charterName: trip.charter_name,
    location: trip.location,
    totalNauticalMiles: trip.total_nautical_miles,
    totalEngineHours: trip.total_engine_hours,
    coordinates: trip.coordinates as unknown as Coordinates,
    isActive: trip.is_active,
    routes: [], // Routes will be handled separately
    user_id: trip.user_id,
    booking_id: trip.booking_id,
  }));
};

export const getTripById = async (tripId: string): Promise<Trip | null> => {
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("id", tripId)
    .single();

  if (error) {
    console.error("Error fetching trip:", error);
    return null;
  }

  return {
    id: data.id,
    name: data.name,
    startDate: new Date(data.start_date),
    endDate: new Date(data.end_date),
    startingMarina: data.starting_marina,
    endingMarina: data.ending_marina,
    vesselType: data.vessel_type as VesselType,
    vesselName: data.vessel_name,
    vesselLength: data.vessel_length,
    price: data.price,
    charterName: data.charter_name,
    location: data.location,
    totalNauticalMiles: data.total_nautical_miles,
    totalEngineHours: data.total_engine_hours,
    coordinates: data.coordinates as unknown as Coordinates,
    isActive: data.is_active,
    routes: [], // Routes will be handled separately
    user_id: data.user_id,
    booking_id: data.booking_id,
  };
};

export const addTrip = async (trip: Omit<Trip, "id">): Promise<Trip> => {
  const { data, error } = await supabase
    .from("trips")
    .insert({
      user_id: trip.user_id,
      booking_id: trip.booking_id,
      name: trip.name,
      start_date: trip.startDate.toISOString(),
      end_date: trip.endDate.toISOString(),
      starting_marina: trip.startingMarina,
      ending_marina: trip.endingMarina,
      vessel_type: trip.vesselType,
      vessel_name: trip.vesselName,
      vessel_length: trip.vesselLength,
      price: trip.price,
      charter_name: trip.charterName,
      location: trip.location,
      total_nautical_miles: trip.totalNauticalMiles,
      total_engine_hours: trip.totalEngineHours,
      coordinates: trip.coordinates,
      is_active: trip.isActive,
    })
    .select()
    .single();

  if (error) {
    console.error("Error adding trip:", error);
    throw error;
  }

  return {
    id: data.id,
    ...trip,
  };
};

export const updateTrip = async (trip: Trip): Promise<Trip> => {
  const { data, error } = await supabase
    .from("trips")
    .update({
      name: trip.name,
      start_date: trip.startDate.toISOString(),
      end_date: trip.endDate.toISOString(),
      starting_marina: trip.startingMarina,
      ending_marina: trip.endingMarina,
      vessel_type: trip.vesselType,
      vessel_name: trip.vesselName,
      vessel_length: trip.vesselLength,
      price: trip.price,
      charter_name: trip.charterName,
      location: trip.location,
      total_nautical_miles: trip.totalNauticalMiles,
      total_engine_hours: trip.totalEngineHours,
      coordinates: trip.coordinates,
      is_active: trip.isActive,
    })
    .eq("id", trip.id)
    .select()
    .single();

  if (error) {
    console.error("Error updating trip:", error);
    throw error;
  }

  return {
    ...trip,
    id: data.id,
  };
};

export const deleteTrip = async (tripId: string): Promise<boolean> => {
  const { error } = await supabase
    .from("logbook_data")
    .delete()
    .eq("id", Number(tripId));

  if (error) {
    console.error("Error deleting trip:", error);
    throw error;
  }

  return true;
};
