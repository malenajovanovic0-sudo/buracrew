import { useEffect, useState } from "react";
import { format, parseISO, compareAsc } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Euro, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatAmount } from "@/utils/dateFormatters";
import { BookingDetailsDialog } from "./BookingDetailsDialog";

interface ConfirmedBooking {
  id: string;
  charterName: string;
  vesselName: string;
  startDate: string;
  endDate: string;
  amount: number;
  location: string;
}

// Mock data for confirmed bookings
const mockConfirmedBookings: ConfirmedBooking[] = [];

export const ConfirmedBookingsTab = () => {
  const [sortedBookings, setSortedBookings] = useState<ConfirmedBooking[]>([]);
  const [selectedBooking, setSelectedBooking] =
    useState<ConfirmedBooking | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);

  useEffect(() => {
    // Sort bookings by start date (closest to today first)
    const sorted = [...mockConfirmedBookings].sort((a, b) =>
      compareAsc(parseISO(a.startDate), parseISO(b.startDate))
    );

    setSortedBookings(sorted);
  }, []);

  const handleViewDetails = (booking: ConfirmedBooking) => {
    setSelectedBooking(booking);
    setShowDetailsDialog(true);
  };

  const handleCloseDetailsDialog = () => {
    setShowDetailsDialog(false);
    setSelectedBooking(null);
  };

  // Convert confirmed booking to the format expected by BookingDetailsDialog
  const formatBookingForDialog = (booking: ConfirmedBooking | null) => {
    if (!booking) return null;

    return {
      id: booking.id,
      name: booking.charterName,
      date: `${format(parseISO(booking.startDate), "MMM d, yyyy")} to ${format(
        parseISO(booking.endDate),
        "MMM d, yyyy"
      )}`,
      status: "confirmed",
      role: "charter",
      location: booking.location,
      vesselName: booking.vesselName,
      vesselType: "Sailing Yacht", // Default value
      compensation: `${booking.amount}`,
      jobDetails: "Details not available for confirmed bookings",
      requirements: "Requirements not available for confirmed bookings",
    };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Confirmed Bookings</CardTitle>
      </CardHeader>
      <CardContent>
        {sortedBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-3 text-muted-foreground">
              <CalendarDays className="mx-auto h-12 w-12 opacity-50" />
            </div>
            <p className="text-lg font-medium">No confirmed bookings</p>
            <p className="text-sm text-muted-foreground mt-1">
              Your confirmed bookings will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedBookings.map((booking) => (
              <div key={booking.id} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">{booking.charterName}</h3>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="mr-1 h-3 w-3" />
                      <span>{booking.location}</span>
                    </div>
                  </div>
                  <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20">Accepted</Badge>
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

                <div className="mt-4 flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl border-gray-300 hover:border-gray-400 transition-transform hover:scale-105 hover:text-inherit"
                    onClick={() => handleViewDetails(booking)}
                  >
                    View Details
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
          booking={formatBookingForDialog(selectedBooking)}
          onClose={handleCloseDetailsDialog}
        />
      )}
    </Card>
  );
};
