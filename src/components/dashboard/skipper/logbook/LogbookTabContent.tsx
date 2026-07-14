// @ts-nocheck
import React, { useState } from "react";
import LogbookHeader from "./LogbookHeader";
import LogbookStats from "./LogbookStats";
import TripsTable from "./TripsTable";
import TripDialog from "./TripDialog";
import TripDetailsPage from "./TripDetailsPage";
import { Trip, RouteEntry } from "./types";
import { useLogbook } from "@/contexts/LogbookContext";

const LogbookTabContent = () => {
  const { trips, addTrip, updateTrip, deleteTrip, deleteRoute } = useLogbook();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [showTripDetails, setShowTripDetails] = useState(false);

  const activeTrip = activeTripId
    ? trips.find((trip) => trip.id === activeTripId)
    : null;

  const handleAddTrip = (trip: Trip) => {
    addTrip(trip);

    // Close dialog
    setIsDialogOpen(false);
    setActiveTripId(null);
  };

  const handleAddRoute = (tripId: string, route: RouteEntry) => {
    const tripToUpdate = trips.find((trip) => trip.id === tripId);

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

      updateTrip(updatedTrip);
    }
  };

  const handleViewTrip = (tripId: string) => {
    setActiveTripId(tripId);
    setShowTripDetails(true);
  };

  const handleDeleteTrip = async (tripId: string): Promise<boolean> => {
    try {
      // Call the deleteTrip function from LogbookContext which now returns a Promise<boolean>
      const success = await deleteTrip(tripId);
      
      if (success) {
        // Only update UI if deletion was successful
        setShowTripDetails(false);
        setActiveTripId(null);
        // You could add a success notification here if desired
      } else {
        // Handle the case where deletion was not successful
        console.error("Failed to delete trip");
        // You could add an error notification here if desired
      }
      return true;
    } catch (error) {
      console.error("Error deleting trip:", error);
      return false;
    }
  };

  const handleDeleteRoute = async (
    tripId: string,
    routeId: string
  ): Promise<void> => {
    console.log(
      "handleDeleteRoute called in LogbookTabContent with tripId:",
      tripId,
      "and routeId:",
      routeId
    );
    try {
      // Make sure we're calling the deleteRoute function from the LogbookContext
      if (typeof deleteRoute === "function") {
        console.log("Calling deleteRoute from LogbookContext");
        const success = await deleteRoute(tripId, routeId);
        console.log("deleteRoute returned:", success);
        if (success) {
          console.log("Route deleted successfully");
          // Force a re-render by updating the activeTrip
          if (activeTrip && tripId === activeTrip.id) {
            const updatedTrip = trips.find((t) => t.id === tripId);
            if (updatedTrip) {
              setActiveTripId(updatedTrip.id); // This will trigger a re-render
            }
          }
        }
      } else {
        console.error("deleteRoute is not a function in LogbookContext");
      }
    } catch (error) {
      console.error("Error deleting route:", error);
    }
  };

  const handleEditTrip = (tripId: string) => {
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {showTripDetails && activeTrip ? (
        <TripDetailsPage
          trip={activeTrip}
          onBack={() => {
            setShowTripDetails(false);
            setActiveTripId(null);
          }}
          onDelete={handleDeleteTrip}
          onDeleteRoute={handleDeleteRoute}
        />
      ) : (
        <>
          <div className="pt-6">
            <LogbookHeader
              onNewTrip={() => {
                setActiveTripId(null);
                setIsDialogOpen(true);
              }}
            />
          </div>

          <LogbookStats trips={trips} />

          <TripsTable
            trips={trips}
            onViewTrip={handleViewTrip}
            onDeleteTrip={handleDeleteTrip}
          />
        </>
      )}

      <TripDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        activeTrip={activeTrip}
        onSaveTrip={handleAddTrip}
        onAddRoute={handleAddRoute}
      />
    </div>
  );
};

export default LogbookTabContent;
