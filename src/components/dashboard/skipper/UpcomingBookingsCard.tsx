
import { CalendarDays, Euro } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateDisplay, formatAmount } from "@/utils/dateFormatters";
import { parseISO, addDays, isWithinInterval } from "date-fns";

interface Booking {
  id: string;
  charterName: string;
  startDate: string;
  endDate: string;
  status: string;
  amount: number;
  location: string;
}

interface UpcomingBookingsCardProps {
  bookings: Booking[];
}

const UpcomingBookingsCard = ({ bookings }: UpcomingBookingsCardProps) => {
  // Filter to only show confirmed bookings for the next 14 days
  const today = new Date();
  const twoWeeksFromNow = addDays(today, 14);
  
  const upcomingBookings = bookings.filter(booking => {
    // First filter for confirmed status
    if (booking.status !== "confirmed") return false;
    
    // Then check if the booking is within the next 14 days
    try {
      const startDate = parseISO(booking.startDate);
      return isWithinInterval(startDate, { start: today, end: twoWeeksFromNow });
    } catch (error) {
      console.error("Error parsing date:", error);
      return false;
    }
  });

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Upcoming Bookings</CardTitle>
        <CardDescription>
          Your scheduled trips for the next 14 days
        </CardDescription>
      </CardHeader>
      <CardContent>
        {upcomingBookings.length > 0 ? (
          upcomingBookings.map(booking => (
            <div key={booking.id} className="mb-4 flex items-center justify-between last:mb-0">
              <div>
                <p className="font-medium">{booking.charterName}</p>
                <div className="flex items-center text-sm text-muted-foreground">
                  <CalendarDays className="mr-1 h-3 w-3" />
                  <span>
                    {formatDateDisplay(`${booking.startDate} to ${booking.endDate}`)}
                  </span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Euro className="mr-1 h-3 w-3" />
                  <span>{formatAmount(booking.amount)}</span>
                </div>
              </div>
              <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20">
                Accepted
              </Badge>
            </div>
          ))
        ) : (
          <p className="text-center text-muted-foreground">No upcoming bookings in the next 14 days.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default UpcomingBookingsCard;
