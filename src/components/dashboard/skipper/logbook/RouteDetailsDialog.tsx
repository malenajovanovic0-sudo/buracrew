import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Calendar,
  Navigation,
  Anchor,
  Route as RouteIcon,
  Clock,
  Cloud,
  FileText,
} from "lucide-react";
import { RouteEntry } from "./types";

interface RouteDetailsDialogProps {
  route: RouteEntry | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete: (
    routeId: string,
    tripId?: string,
    onSuccess?: () => void
  ) => Promise<boolean | void>;
}

const RouteDetailsDialog: React.FC<RouteDetailsDialogProps> = ({
  route,
  isOpen,
  onClose,
  onDelete,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  const handleDelete = async () => {
    console.log("handleDelete called in RouteDetailsDialog");
    if (!route) {
      console.log("No route to delete");
      return;
    }

    console.log("Setting isDeleting to true");
    setIsDeleting(true);
    try {
      console.log(
        "Calling onDelete with route ID:",
        route.id,
        "and trip ID:",
        route.tripId
      );

      // Call onDelete with the route and trip IDs
      const result = await onDelete(route.id, route.tripId);
      console.log("Delete attempt completed with result:", result);
      
      // Close the dialog after successful deletion
      onClose();
      
      // Navigate to the logbook tab with a full page load
      // This will both navigate AND refresh the page in one step
      console.log("Redirecting to logbook tab with full page load");
      window.location.href = "/dashboard/skipper?tab=logbook";
    } catch (error) {
      console.error("Error deleting route:", error);
      setIsDeleting(false);
    }
  };

  if (!route) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Route Details</DialogTitle>
          <DialogDescription>
            Day {route.day} - {format(route.date, "MMMM d, yyyy")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-start gap-3">
            <Navigation className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-medium">Route</h3>
              <p>
                {route.departurePort} to {route.arrivalPort}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-medium">Date</h3>
              <p>{format(route.date, "MMMM d, yyyy")}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <RouteIcon className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-medium">Distance</h3>
              <p>{route.nauticalMiles} nautical miles</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-medium">Engine Hours</h3>
              <p>{route.engineHours} hours</p>
            </div>
          </div>

          {/* Always show weather section, even if empty */}
          <div className="flex items-start gap-3">
            <Cloud className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-medium">Weather</h3>
              <p>{route.weather || "No weather information recorded"}</p>
            </div>
          </div>

          {route.remarks && (
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h3 className="font-medium">Remarks</h3>
                <p>{route.remarks}</p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Delete Route</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete
                  this route from your trip log.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={(e) => {
                    e.preventDefault();
                    handleDelete();
                  }}
                  disabled={isDeleting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RouteDetailsDialog;
