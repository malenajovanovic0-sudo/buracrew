// @ts-nocheck
import { supabase } from "@/integrations/supabase/client";
import { RouteEntry } from "@/components/dashboard/skipper/logbook/types";

interface DbRoute {
  id: string;
  trip_id: string;
  day: number;
  departure_port: string;
  arrival_port: string;
  date: string;
  nautical_miles: number;
  engine_hours: number;
  weather?: string;
  remarks?: string;
}

export const getRoutes = async (tripId: string): Promise<RouteEntry[]> => {
  const { data, error } = await supabase
    .from("routes")
    .select("*")
    .eq("trip_id", tripId);

  if (error) {
    console.error("Error fetching routes:", error);
    throw error;
  }

  return data.map((route: DbRoute) => ({
    id: route.id,
    tripId: route.trip_id,
    day: route.day,
    departurePort: route.departure_port,
    arrivalPort: route.arrival_port,
    date: new Date(route.date),
    nauticalMiles: route.nautical_miles,
    engineHours: route.engine_hours,
    weather: route.weather,
    remarks: route.remarks,
  }));
};

export const addRoute = async (route: Omit<RouteEntry, "id">): Promise<RouteEntry> => {
  const { data, error } = await supabase
    .from("routes")
    .insert({
      trip_id: route.tripId,
      day: route.day,
      departure_port: route.departurePort,
      arrival_port: route.arrivalPort,
      date: route.date.toISOString(),
      nautical_miles: route.nauticalMiles,
      engine_hours: route.engineHours,
      weather: route.weather,
      remarks: route.remarks,
    })
    .select()
    .single();

  if (error) {
    console.error("Error adding route:", error);
    throw error;
  }

  const dbRoute = data as unknown as DbRoute;

  return {
    id: dbRoute.id,
    tripId: dbRoute.trip_id,
    day: dbRoute.day,
    departurePort: dbRoute.departure_port,
    arrivalPort: dbRoute.arrival_port,
    date: new Date(dbRoute.date),
    nauticalMiles: dbRoute.nautical_miles,
    engineHours: dbRoute.engine_hours,
    weather: dbRoute.weather,
    remarks: dbRoute.remarks,
  };
};

export const deleteRoute = async (routeId: string): Promise<boolean> => {
  try {
    console.log("Deleting route with ID:" + routeId);
    const { error } = await supabase
      .from("routes")
      .delete()
      .eq("id", routeId);

    if (error) {
      console.error("Error deleting route:", error);
      throw error;
    }

    return true;
  } catch (error) {
    console.error("Exception when deleting route:", error);
    throw error;
  }
};
