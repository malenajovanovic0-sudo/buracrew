import React, { useState } from "react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Trip } from "./types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface TripsTableProps {
  trips: Trip[];
  onViewTrip: (tripId: string) => void;
  onDeleteTrip?: (tripId: string) => Promise<boolean>;
  readOnly?: boolean;
  caption?: string;
}

const TripsTable = ({ trips, onViewTrip, onDeleteTrip, readOnly = false, caption }: TripsTableProps) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [tripToDelete, setTripToDelete] = useState<string | null>(null);

  const handleDeleteClick = (e: React.MouseEvent, tripId: string) => {
    e.stopPropagation(); // Prevent row click event
    setTripToDelete(tripId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (tripToDelete && onDeleteTrip) {
      await onDeleteTrip(tripToDelete);
      setTripToDelete(null);
    }
    setIsDeleteDialogOpen(false);
  };

  const handleCancelDelete = () => {
    setTripToDelete(null);
    setIsDeleteDialogOpen(false);
  };
  if (trips.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 border rounded-md">
        <p className="text-muted-foreground">No trips found</p>
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableCaption>{caption ?? "Your logbook trips"}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Trip Name</TableHead>
            <TableHead>Dates</TableHead>
            <TableHead>Vessel</TableHead>
            {!readOnly && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {trips.map((trip) => (
            <TableRow
              key={trip.id}
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => onViewTrip(trip.id)}
            >
            <TableCell className="font-medium">
              {trip.name}
              {trip.charterName && (
                <div className="text-xs text-muted-foreground mt-1">
                  Charter: {trip.charterName}
                </div>
              )}
              {trip.location && (
                <div className="text-xs text-muted-foreground">
                  Location: {trip.location}
                </div>
              )}
            </TableCell>
            <TableCell>
              {format(trip.startDate, "MMM d, yyyy")} -{" "}
              {format(trip.endDate, "MMM d, yyyy")}
            </TableCell>
            <TableCell>
              {trip.vesselName}
              <div className="text-xs text-muted-foreground">
                {trip.vesselType}, {trip.vesselLength}ft
              </div>
            </TableCell>
            {readOnly ? (
               <TableCell className="text-right">
                  <ChevronRight className="h-4 w-4 inline-block" />
               </TableCell>
            ) : (
                <>
                    <TableCell className="text-right">
                    <ChevronRight className="h-4 w-4 inline-block" />
                    </TableCell>
                    <TableCell className="text-right">
                    {/* Delete button */}
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-white hover:bg-red-600"
                        onClick={(e) => handleDeleteClick(e, trip.id)}
                    >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                    </Button>
                    </TableCell>
                </>
            )}
          </TableRow>
        ))}
      </TableBody>
      </Table>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the trip
              and all its associated routes from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelDelete}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default TripsTable;
