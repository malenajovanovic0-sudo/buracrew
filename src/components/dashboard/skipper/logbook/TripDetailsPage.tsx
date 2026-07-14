// @ts-nocheck
import React, { useState } from "react";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  Trash2,
  Ship,
  MapPin,
  Calendar,
  Anchor,
  Route,
} from "lucide-react";
import { Trip } from "@/types";
import RoutesList from "./RoutesList";

interface TripDetailsPageProps {
  trip: Trip;
  onBack: () => void;
  onDelete: (tripId: string) => Promise<void>;
  onDeleteRoute?: (tripId: string, routeId: string) => Promise<void>;
}

const TripDetailsPage: React.FC<TripDetailsPageProps> = ({
  trip,
  onBack,
  onDelete,
  onDeleteRoute
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(trip.id);
      // No need to navigate back as the parent component will handle this
    } catch (error) {
      console.error("Error deleting trip:", error);
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Logbook
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="flex items-center gap-2">
              <Trash2 className="h-4 w-4" />
              Delete Trip
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the trip
                "{trip.name}" and all its associated routes from your logbook.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{trip.name}</CardTitle>
          <CardDescription>
            {trip.charterName && (
              <div className="text-sm">Charter: {trip.charterName}</div>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Routes section - moved to the top for immediate visibility */}
          {trip.routes && trip.routes.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-medium mb-4">Routes</h3>
              <RoutesList
                routes={trip.routes}
                tripName={trip.name}
                onDeleteRoute={onDeleteRoute ? async (routeId) => {
                  console.log("onDeleteRoute handler in TripDetailsPage called with routeId:", routeId);
                  console.log("Calling parent onDeleteRoute with tripId:", trip.id);
                  try {
                    await onDeleteRoute(trip.id, routeId);
                    console.log("Parent onDeleteRoute completed successfully");
                  } catch (error) {
                    console.error("Error in TripDetailsPage onDeleteRoute:", error);
                  }
                } : undefined}
              />
            </div>
          )}

          {/* Trip details section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Ship className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h3 className="font-medium">Vessel</h3>
                  <p>{trip.vesselName}</p>
                  <p className="text-sm text-muted-foreground">
                    {trip.vesselType}, {trip.vesselLength}ft
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h3 className="font-medium">Dates</h3>
                  <p>
                    {format(trip.startDate, "MMMM d, yyyy")} - {format(trip.endDate, "MMMM d, yyyy")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {Math.ceil((trip.endDate.getTime() - trip.startDate.getTime()) / (1000 * 60 * 60 * 24))} days
                  </p>
                </div>
              </div>

              {trip.location && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-medium">Location</h3>
                    <p>{trip.location}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Anchor className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h3 className="font-medium">Marinas</h3>
                  <p>Starting: {trip.startingMarina}</p>
                  <p>Ending: {trip.endingMarina}</p>
                </div>
              </div>

              {trip.totalNauticalMiles && (
                <div className="flex items-start gap-3">
                  <Route className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-medium">Distance</h3>
                    <p>{trip.totalNauticalMiles} nautical miles</p>
                  </div>
                </div>
              )}

              {trip.price && (
                <div className="flex items-start gap-3">
                  <div>
                    <h3 className="font-medium">Price</h3>
                    <p>€{trip.price.toLocaleString()}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TripDetailsPage;
