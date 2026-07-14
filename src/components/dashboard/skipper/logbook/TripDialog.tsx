import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TripForm from "./TripForm";
import RouteForm from "./RouteForm";
import RoutesList from "./RoutesList";
import { useLogbook } from "@/contexts/LogbookContext";
import { Trip, RouteEntry } from "./types";

interface TripDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  activeTrip: Trip | null;
  onSaveTrip?: (trip: Trip) => void;
  onAddRoute?: (tripId: string, route: RouteEntry) => void;
  readOnly?: boolean;
}

const TripDialog = ({
  isOpen,
  setIsOpen,
  activeTrip,
  onSaveTrip,
  onAddRoute,
  readOnly = false,
}: TripDialogProps) => {
  const { deleteRoute } = useLogbook();
  // Set default tab to "routes" if there's an active trip, otherwise "trip"
  const [activeTab, setActiveTab] = useState<string>(
    activeTrip ? "routes" : "trip"
  );

  // Update active tab when activeTrip changes
  React.useEffect(() => {
    if (activeTrip) {
      setActiveTab("routes");
    } else {
      setActiveTab("trip");
    }
  }, [activeTrip]);

  const handleDialogClose = () => {
    setIsOpen(false);
    // We'll let the useEffect handle resetting the tab
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogClose}>
      <DialogContent className="sm:max-w-[1100px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {activeTrip ? `TRIP: ${activeTrip.name}` : "Record New TRIP"}
          </DialogTitle>
          <DialogDescription>
            {activeTrip
              ? "View or add daily routes to your trip."
              : "Please record your trip details including the vessel and date range."}
          </DialogDescription>
        </DialogHeader>

        {activeTrip ? (
          readOnly ? (
            <RoutesList
              routes={activeTrip.routes}
              tripName={activeTrip.name}
              readOnly={true}
            />
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="routes">Routes</TabsTrigger>
                <TabsTrigger value="new-route">Add Route</TabsTrigger>
              </TabsList>

              <TabsContent value="routes">
                <RoutesList
                  routes={activeTrip.routes}
                  tripName={activeTrip.name}
                  onDeleteRoute={async (routeId, tripId) => {
                    try {
                      // Use the tripId from the route if available, otherwise use the activeTrip.id
                      const effectiveTripId = tripId || activeTrip.id;
                      console.log("TripDialog: Deleting route", routeId, "from trip", effectiveTripId);
                      
                      // Make sure we're passing the parameters in the correct order
                      const result = await deleteRoute(effectiveTripId, routeId);
                      console.log("TripDialog: Delete result:", result);
                    } catch (error) {
                      console.error("TripDialog: Error deleting route:", error);
                    }
                  }}
                />
              </TabsContent>

              <TabsContent value="new-route">
                <RouteForm
                  tripId={activeTrip.id}
                  existingRoutes={activeTrip.routes}
                  onSubmit={(route) => {
                    if (onAddRoute) onAddRoute(activeTrip.id, route);
                    setActiveTab("routes");
                  }}
                  onCancel={() => setActiveTab("routes")}
                />
              </TabsContent>
            </Tabs>
          )
        ) : (
          !readOnly && onSaveTrip ? <TripForm onSubmit={onSaveTrip} onCancel={handleDialogClose} /> : null
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TripDialog;
