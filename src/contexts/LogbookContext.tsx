import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  Trip,
  SkipperLocation,
} from "@/components/dashboard/skipper/logbook/types";
import { format, addDays, isAfter, isBefore, isEqual } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { getTrips, addTrip, updateTrip, deleteTrip } from "@/services/trips";
import { deleteRoute } from "@/services/routes";

interface LogbookContextType {
  trips: Trip[];
  addTrip: (trip: Trip) => void;
  updateTrip: (updatedTrip: Trip) => void;
  deleteTrip: (tripId: string) => Promise<boolean>; // Updated to return Promise<boolean>
  deleteRoute: (
    tripId: string,
    routeId: string,
    onSuccess?: () => void
  ) => Promise<boolean>;
  getCurrentLocation: () => SkipperLocation | null;
  updateSkipperLocationBasedOnTrips: () => void;
}

const LogbookContext = createContext<LogbookContextType | undefined>(undefined);

export const useLogbook = () => {
  const context = useContext(LogbookContext);
  if (context === undefined) {
    throw new Error("useLogbook must be used within a LogbookProvider");
  }
  return context;
};

interface LogbookProviderProps {
  children: ReactNode;
}

export const LogbookProvider: React.FC<LogbookProviderProps> = ({
  children,
}) => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [currentLocation, setCurrentLocation] =
    useState<SkipperLocation | null>(null);
  const { user } = useAuth();

  // Load trips from Supabase
  useEffect(() => {
    if (!user?.id) return;

    const loadTrips = async () => {
      try {
        const fetchedTrips = await getTrips(user.id);
        setTrips(fetchedTrips);
        updateCurrentLocation(fetchedTrips);
      } catch (error) {
        console.error("Error loading trips:", error);
      }
    };

    loadTrips();
  }, [user?.id]);

  const handleAddTrip = async (trip: Trip) => {
    try {
      const newTrip = await addTrip(trip);
      setTrips((prevTrips) => [newTrip, ...prevTrips]);
      updateCurrentLocation([newTrip, ...trips]);
    } catch (error) {
      console.error("Error adding trip:", error);
      throw error;
    }
  };

  const handleUpdateTrip = async (updatedTrip: Trip) => {
    try {
      const trip = await updateTrip(updatedTrip);
      // Update state with the latest trip data
      setTrips((prevTrips) => {
        const updatedTrips = prevTrips.map((t) =>
          t.id === trip.id ? trip : t
        );
        // Use the updated trips array for updating current location
        updateCurrentLocation(updatedTrips);
        return updatedTrips;
      });
    } catch (error) {
      console.error("Error updating trip:", error);
      throw error;
    }
  };

  // Function to determine which trip is currently active
  const updateCurrentLocation = (currentTrips: Trip[]) => {
    if (!user || !currentTrips.length) return;

    const today = new Date();

    // Find any trip that is currently ongoing (today is between startDate and endDate)
    const activeTrip = currentTrips.find(
      (trip) =>
        (isEqual(trip.startDate, today) || isBefore(trip.startDate, today)) &&
        (isEqual(trip.endDate, today) || isAfter(trip.endDate, today))
    );

    // Find the next upcoming trip
    const upcomingTrips = currentTrips
      .filter((trip) => isAfter(trip.startDate, today))
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    const nextTrip = upcomingTrips.length > 0 ? upcomingTrips[0] : null;

    // Update each trip's isActive status
    const updatedTrips = currentTrips.map((trip) => ({
      ...trip,
      isActive: trip === activeTrip,
    }));

    // If trips were updated, save them
    if (JSON.stringify(updatedTrips) !== JSON.stringify(currentTrips)) {
      setTrips(updatedTrips);
    }

    // Set the current location based on active or most recently completed trip
    if (activeTrip) {
      setCurrentLocation({
        id: currentLocation?.id || '', // Preserve existing id or use a placeholder if needed
        user_id: user.id,
        current_marina: activeTrip.startingMarina,
        coordinates: activeTrip.coordinates,
        last_updated: new Date().toISOString(),
        next_destination: activeTrip.endingMarina,
        next_arrival_date: activeTrip.endDate.toISOString(),
      });
    } else {
      // If no active trip, find the most recently completed trip
      const pastTrips = currentTrips
        .filter((trip) => isBefore(trip.endDate, today))
        .sort((a, b) => b.endDate.getTime() - a.endDate.getTime());

      const lastTrip = pastTrips.length > 0 ? pastTrips[0] : null;

      if (lastTrip) {
        setCurrentLocation({
          id: currentLocation?.id || '', // Preserve existing id or use a placeholder if needed
          user_id: user.id,
          current_marina: lastTrip.endingMarina,
          coordinates: lastTrip.coordinates,
          last_updated: new Date().toISOString(),
          next_destination: nextTrip?.startingMarina,
          next_arrival_date: nextTrip?.startDate.toISOString(),
        });
      }
    }
  };

  // Function to manually trigger location update
  const updateSkipperLocationBasedOnTrips = () => {
    updateCurrentLocation(trips);
  };

  // Function to get the current skipper location
  const getCurrentLocation = () => {
    return currentLocation;
  };

  const handleDeleteTrip = async (tripId: string): Promise<boolean> => {
    try {
      // Call the backend service to delete the trip from the database
      const success = await deleteTrip(tripId);
      
      if (success) {
        // Update the UI state only after successful backend deletion
        setTrips((prevTrips) => {
          const updatedTrips = prevTrips.filter((t) => t.id !== tripId);
          // Update location after trip deletion using the new list
          updateCurrentLocation(updatedTrips);
          return updatedTrips;
        });
      }
      
      return success;
    } catch (error) {
      console.error("Error deleting trip:", error);
      throw error;
    }
  };

  const handleDeleteRoute = async (
    tripId: string,
    routeId: string,
    onSuccess?: () => void
  ): Promise<boolean> => {
    console.log(
      "handleDeleteRoute called in LogbookContext with tripId:",
      tripId,
      "and routeId:",
      routeId
    );
    try {
      // First, call the API to delete the route from the database
      console.log("Calling deleteRoute service with routeId:", routeId);
      const success = await deleteRoute(routeId);
      console.log("deleteRoute service returned:", success);

      if (!success) {
        console.log("API call failed");
        return false;
      }

      // If the API call was successful, update the UI state
      console.log("Finding trip to update");
      console.log(
        "Available trips:",
        trips.map((t) => ({ id: t.id, name: t.name }))
      );

      // Try to find the trip in our state
      const tripToUpdate = trips.find((t) => t.id === tripId);

      if (!tripToUpdate) {
        console.log("Could not find trip with ID:", tripId);
        console.log(
          "Trip IDs in state:",
          trips.map((t) => t.id)
        );

        // Even though we couldn't find the trip, the route was deleted from the database
        // Let's try to find the route in any trip and remove it
        let foundAndUpdated = false;

        setTrips((prevTrips) => {
          return prevTrips.map((trip) => {
            const routeIndex = trip.routes.findIndex((r) => r.id === routeId);
            if (routeIndex >= 0) {
              console.log("Found route in trip:", trip.name);
              foundAndUpdated = true;

              // Create a new array without the deleted route
              const updatedRoutes = trip.routes.filter((r) => r.id !== routeId);

              // Recalculate totals
              const totalNauticalMiles = updatedRoutes.reduce(
                (sum, r) => sum + r.nauticalMiles,
                0
              );
              const totalEngineHours = updatedRoutes.reduce(
                (sum, r) => sum + r.engineHours,
                0
              );

              return {
                ...trip,
                routes: updatedRoutes,
                totalNauticalMiles,
                totalEngineHours,
              };
            }
            return trip;
          });
        });

        return success;
      }

      // If we found the trip, update it normally
      console.log("Found trip to update:", tripToUpdate.name);
      const updatedRoutes = tripToUpdate.routes.filter((r) => r.id !== routeId);
      console.log("Filtered routes, remaining count:", updatedRoutes.length);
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

      // Update the UI state
      setTrips((prevTrips) =>
        prevTrips.map((t) => (t.id === tripId ? updatedTrip : t))
      );

      // Update the current location with the new trip data
      updateCurrentLocation(
        trips.map((t) => (t.id === tripId ? updatedTrip : t))
      );
      console.log("Trip updated successfully");

      // Call the onSuccess callback if provided
      if (onSuccess) {
        console.log("Calling navigation callback");
        onSuccess();
      }

      return success;
    } catch (error) {
      console.error("Error deleting route:", error);
      throw error;
    }
  };

  return (
    <LogbookContext.Provider
      value={{
        trips,
        addTrip: handleAddTrip,
        updateTrip: handleUpdateTrip,
        deleteTrip: handleDeleteTrip,
        deleteRoute: handleDeleteRoute,
        getCurrentLocation,
        updateSkipperLocationBasedOnTrips,
      }}
    >
      {children}
    </LogbookContext.Provider>
  );
};
