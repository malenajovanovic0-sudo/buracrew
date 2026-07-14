// @ts-nocheck
import TabContentWrapper from "./TabContentWrapper";
import React, { useState, useEffect } from "react";
import LogbookHeader from "./logbook/LogbookHeader";
import LogbookStats from "./logbook/LogbookStats";
import TripsTable from "./logbook/TripsTable";
import TripDialog from "./logbook/TripDialog";
import { Trip, RouteEntry, DbRoute } from "./logbook/types";
import { useLogbook } from "@/contexts/LogbookContext";
import {
  storeTrip,
  getTrips,
  addRoute,
  getRoutes,
} from "@/integrations/supabase/util/skipper";
import { deleteTrip as deleteTripsService } from "@/services/trips";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { format } from "date-fns";
import { VesselType } from "@/types";

const LogbookTabContent = () => {
  const { trips: contextTrips, addTrip, updateTrip, deleteTrip: contextDeleteTrip } = useLogbook();
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch trips and their routes when component mounts
  useEffect(() => {
    const fetchTripsAndRoutes = async () => {
      if (!user?.id) return;

      try {
        setIsLoading(true);
        // Fetch all trips
        const tripData = await getTrips(user.id);

        // Convert the data from Supabase format to our Trip format
        const formattedTrips = tripData.map((trip) => ({
          id: String(trip.id), // Convert id to string
          name: trip.trip_name,
          startDate: new Date(trip.start_date),
          endDate: new Date(trip.end_date),
          startingMarina: trip.starting_marina,
          endingMarina: trip.ending_marina,
          vesselType: trip.vessel_type as VesselType,
          vesselName: trip.vessel_name,
          vesselLength: trip.vessel_length,
          booking: trip.booking || false,
          routes: [], // Will be populated later
          totalNauticalMiles: 0, // Will be calculated after routes are fetched
          totalEngineHours: 0, // Will be calculated after routes are fetched
        }));

        // Set initial trips without routes
        setTrips(formattedTrips);

        // Fetch routes for all trips
        const tripsWithRoutes = await Promise.all(
          formattedTrips.map(async (trip) => {
            try {
              const routeData = await getRoutes(trip.id);

              // Convert the data from Supabase format to our RouteEntry format
              const formattedRoutes = routeData.map(
                (route: any, index: number) => ({
                  id: String(route.id),
                  tripId: String(route.trip_id),
                  day: index + 1, // Use index as day number since it's not in the database
                  departurePort: route.start_port,
                  arrivalPort: route.end_port,
                  date: new Date(route.start_date), // Use start_date as the route date
                  nauticalMiles: route.distance,
                  engineHours: route.engine_hours,
                  weather: route.weather,
                  remarks: route.notes || "",
                })
              );

              // Calculate totals
              const totalNauticalMiles = formattedRoutes.reduce(
                (sum, r) => sum + r.nauticalMiles,
                0
              );
              const totalEngineHours = formattedRoutes.reduce(
                (sum, r) => sum + r.engineHours,
                0
              );

              // Return updated trip with routes and totals
              return {
                ...trip,
                routes: formattedRoutes,
                totalNauticalMiles,
                totalEngineHours,
              };
            } catch (error) {
              console.error(
                `Error fetching routes for trip ${trip.id}:`,
                error
              );
              // Return original trip if routes fetch fails
              return trip;
            }
          })
        );

        // Update trips with routes and totals
        setTrips(tripsWithRoutes);
      } catch (error) {
        console.error("Error fetching trips:", error);
        toast.error("Failed to load trips", {
          description:
            "There was an error loading your trips from the database.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchTripsAndRoutes();
  }, [user?.id]);

  // No need to fetch routes when a trip is selected since we're already loading all routes upfront

  const activeTrip = activeTripId
    ? trips.find((trip) => trip.id === activeTripId)
    : null;

  const handleAddTrip = async (trip: Trip) => {
    try {
      // First store the trip in Supabase
      if (user?.id) {
        // Prepare trip data for Supabase
        const tripData = {
          trip_name: trip.name,
          start_date: trip.startDate,
          end_date: trip.endDate,
          starting_marina: trip.startingMarina,
          ending_marina: trip.endingMarina,
          vessel_type: trip.vesselType,
          vessel_name: trip.vesselName,
          vessel_length: trip.vesselLength,
          booking: trip.booking || false, // Use the booking value from the form
        };

        // Store in Supabase
        const result = await storeTrip(user.id, tripData);

        if (!result.success) {
          console.error("Failed to store trip in database");
          toast.error("Failed to save trip", {
            description: "There was an error saving your trip to the database.",
          });
          return;
        }

        // Show success message
        toast.success("Trip created successfully!", {
          description: `${trip.name} (${format(trip.startDate, "MMM d")} - ${format(trip.endDate, "MMM d")})`,
        });
      }

      // Add to local state
      setTrips((prevTrips) => [trip, ...prevTrips]);

      // Also add to context if needed
      addTrip(trip);

      // Close dialog
      setIsDialogOpen(false);
      setActiveTripId(null);
    } catch (error) {
      console.error("Error adding trip:", error);
    }
  };

  const handleAddRoute = async (tripId: string, route: RouteEntry) => {
    try {
      // First store the route in Supabase
      const result = await addRoute(tripId, route);

      if (!result.success) {
        console.error("Failed to store route in database");
        toast.error("Failed to save route", {
          description: "There was an error saving your route to the database.",
        });
        return;
      }

      // Update the trip in local state
      const tripToUpdate = trips.find((trip) => trip.id === tripId);



      // Show success message after DB success
      const dayNumber = (tripToUpdate?.routes?.length ?? 0) + 1;

      toast.success("Route logged successfully!", {
        description: `Day ${dayNumber}: ${route.departurePort} to ${route.arrivalPort}`,
      });

      if (tripToUpdate) {
        const updatedRoutes = [...tripToUpdate.routes, route];
        const totalNauticalMiles = updatedRoutes.reduce(
          (sum, r) => sum + r.nauticalMiles,
          0
        );
        const totalEngineHours = updatedRoutes.reduce(
          (sum, r) => sum + r.engineHours,
          0
        );

        const updatedTrip = {
          ...tripToUpdate,
          routes: updatedRoutes,
          totalNauticalMiles,
          totalEngineHours,
        };

        // Update in local state
        setTrips((prevTrips) =>
          prevTrips.map((trip) =>
            trip.id === updatedTrip.id ? updatedTrip : trip
          )
        );

        // Also update in context if needed
        updateTrip(updatedTrip);
      }
    } catch (error) {
      console.error("Error adding route:", error);
      toast.error("Failed to add route", {
        description: "There was an error adding your route.",
      });
    }
  };

  const handleViewTrip = (tripId: string) => {
    setActiveTripId(tripId);
    setIsDialogOpen(true);
  };

  const handleDeleteTrip = async (tripId: string): Promise<boolean> => {
    try {
      // First try to delete from the database using the service function
      const success = await deleteTripsService(tripId);

      if (success) {
        // If successful, also try to delete from the context
        if (contextDeleteTrip) {
          await contextDeleteTrip(tripId);
        }

        // Update local state
        setTrips((prevTrips) => prevTrips.filter((trip) => trip.id !== tripId));

        // Show success message
        toast.success("Trip deleted successfully!");

        return true;
      } else {
        toast.error("Failed to delete trip", {
          description: "There was an error deleting your trip from the database.",
        });
        return false;
      }
    } catch (error) {
      console.error("Error deleting trip:", error);
      toast.error("Failed to delete trip", {
        description: "There was an error deleting your trip.",
      });
      return false;
    }
  };

  return (
    <TabContentWrapper
      title="Maritime Logbook"
      description="Record and certify your nautical experience and all your sailing adventures"
      hideHeader={true}
    >
      <div className="space-y-8 py-6">
        <LogbookHeader
          onNewTrip={() => {
            setActiveTripId(null);
            setIsDialogOpen(true);
          }}
        />

        <LogbookStats trips={trips} />

        {isLoading ? (
          <div className="flex items-center justify-center h-32 border rounded-md">
            <p className="text-muted-foreground">Loading trips...</p>
          </div>
        ) : (
          <TripsTable trips={trips} onViewTrip={handleViewTrip} onDeleteTrip={handleDeleteTrip} />
        )}

        <TripDialog
          isOpen={isDialogOpen}
          setIsOpen={setIsDialogOpen}
          activeTrip={activeTrip}
          onSaveTrip={handleAddTrip}
          onAddRoute={handleAddRoute}
        />
      </div>
    </TabContentWrapper>
  );
};

export default LogbookTabContent;
