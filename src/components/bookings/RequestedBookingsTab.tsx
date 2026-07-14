import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Euro, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatAmount } from "@/utils/dateFormatters";
import { BookingDetailsDialog } from "./BookingDetailsDialog";

interface RequestedBooking {
  id: string;
  charterName: string;
  vesselName: string;
  startDate: string;
  endDate: string;
  amount: number;
  location: string;
}

export const RequestedBookingsTab = () => {
  const [requestedBookings, setRequestedBookings] = useState<
    RequestedBooking[]
  >([]);
  const [selectedBooking, setSelectedBooking] =
    useState<RequestedBooking | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);

  const handleViewDetails = (booking: RequestedBooking) => {
    setSelectedBooking(booking);
    setShowDetailsDialog(true);
  };

  const handleCloseDetailsDialog = () => {
    setShowDetailsDialog(false);
    setSelectedBooking(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Requested Bookings</CardTitle>
      </CardHeader>
      <CardContent>
        {requestedBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-3 text-muted-foreground">
              <CalendarDays className="mx-auto h-12 w-12 opacity-50" />
            </div>
            <p className="text-lg font-medium">No booking requests</p>
            <p className="text-sm text-muted-foreground mt-1">
              New booking requests will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requestedBookings.map((booking) => (
              <div key={booking.id} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">{booking.charterName}</h3>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="mr-1 h-3 w-3" />
                      <span>{booking.location}</span>
                    </div>
                  </div>
                  <Badge className="bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 border-yellow-500/20">Pending</Badge>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Vessel Type</p>
                    <p>{booking.vesselName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Amount</p>
                    <div className="flex items-center">
                      <Euro className="mr-1 h-3 w-3" />
                      <span>{formatAmount(booking.amount)}</span>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Dates</p>
                    <div className="flex items-center">
                      <CalendarDays className="mr-1 h-3 w-3" />
                      <span>
                        {format(parseISO(booking.startDate), "MMM d, yyyy")} to{" "}
                        {format(parseISO(booking.endDate), "MMM d, yyyy")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl border-gray-300 hover:border-gray-400 transition-transform hover:scale-105 hover:text-inherit"
                    onClick={() => handleViewDetails(booking)}
                  >
                    View Details
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    className="rounded-xl transition-transform hover:scale-105"
                  >
                    Accept
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="rounded-xl transition-transform hover:scale-105"
                  >
                    Decline
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {selectedBooking && (
        <BookingDetailsDialog
          open={showDetailsDialog}
          onOpenChange={setShowDetailsDialog}
          booking={selectedBooking}
          onClose={handleCloseDetailsDialog}
        />
      )}
    </Card>
  );
};
