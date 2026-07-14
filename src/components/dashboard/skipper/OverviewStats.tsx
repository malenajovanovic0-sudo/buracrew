import {
  BarChart,
  CalendarDays,
  MessageSquare,
  Euro,
} from "lucide-react";
import { useState, useEffect } from "react";
import DashboardStatCard from "./DashboardStatCard";
import { useLogbook } from "@/contexts/LogbookContext";
import { useMessages } from "@/hooks/useMessages";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

const OverviewStats = () => {
  const { trips } = useLogbook();
  const { data: messages = [] } = useMessages();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [totalBookings, setTotalBookings] = useState<number>(0);
  const [upcomingBookings, setUpcomingBookings] = useState<number>(0);
  const [totalEarnings, setTotalEarnings] = useState<number>(0);
  const [earningsIncrease, setEarningsIncrease] = useState<number>(0);
  const [bookingTrend, setBookingTrend] = useState<number>(0);

  useEffect(() => {
    if (!user?.id) return;

    const fetchStatsFromSupabase = async () => {
      setIsLoading(true);
      try {
        // Fetch all bookings for the skipper
        const { data: allBookings, error: bookingsError } = await supabase
          .from("bookings")
          .select("*")
          .eq("skipper_id", user.id);

        if (bookingsError) {
          console.error("Error fetching bookings:", bookingsError);
          return;
        }

        // Calculate total bookings
        setTotalBookings(allBookings.length);

        // Since we don't have start_date and end_date in the bookings table anymore,
        // we need to use our trip data to determine upcoming bookings
        const confirmedBookings = allBookings.filter(
          (booking) => booking.status === "confirmed"
        );

        // Use trips from LogbookContext for upcoming bookings visualization
        // In a real app, we'd join with a trips table here
        const upcomingTripsCount = trips.filter((trip) => {
          const today = new Date();
          return trip.startDate > today;
        }).length;

        // For demo purposes, we'll use confirmed bookings count if no trips data available
        setUpcomingBookings(upcomingTripsCount || confirmedBookings.length);

        // Calculate total earnings from completed or confirmed bookings
        const earnings = allBookings
          .filter(
            (booking) =>
              booking.status === "completed" || booking.status === "confirmed"
          )
          .reduce((total, booking) => total + Number(booking.budget || 0), 0);
        setTotalEarnings(earnings);

        // Calculate booking trends (new bookings in the last 30 days)
        const today = new Date();
        const lastMonth = new Date();
        lastMonth.setDate(lastMonth.getDate() - 30);

        const bookingsLastMonth = allBookings.filter((booking) => {
          const createdAt = new Date(booking.created_at);
          return createdAt >= lastMonth && createdAt <= today;
        }).length;

        // If we had previous month data, we could compare,
        // but for now let's assume this is the increase
        setBookingTrend(bookingsLastMonth);

        // Set a placeholder earnings increase
        // In a real app, this would compare with previous period
        setEarningsIncrease(0); // 12.5% increase
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatsFromSupabase();
  }, [user?.id, trips]);

  // Calculate unread messages from messages hook
  // messages is a Map<string, MessageProps[]> where key is userID and value is array of messages
  console.log(messages)
  
  let unreadMessagesCount = 0;
  
  if (messages && user?.id) {
    // Iterate through all conversations
    Array.from(messages).forEach(([userID, conversationMessages]) => {
      // Count unread messages in this conversation
      const unreadInConversation = conversationMessages.filter((message) => {
        // Message is unread if:
        // 1. read is null (never been read by anyone), OR
        // 2. read exists but current user hasn't read it, AND
        // 3. message was not sent by current user (don't count own messages as unread)
        return !message.sentByMe && (
          message.read === null || 
          (message.read && !message.read[user.id])
        );
      });
      
      unreadMessagesCount += unreadInConversation.length;
    });
  }
  
  console.log("unread messages count", unreadMessagesCount)

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <DashboardStatCard
        title="Total Bookings"
        value={totalBookings.toString()}
        icon={<BarChart className="h-4 w-4 text-muted-foreground" />}
        description={
          bookingTrend > 0
            ? `+${bookingTrend} from last month`
            : `${bookingTrend} from last month`
        }
      />
      <DashboardStatCard
        title="Upcoming Trips"
        value={upcomingBookings.toString()}
        icon={<CalendarDays className="h-4 w-4 text-muted-foreground" />}
      />
      <DashboardStatCard
        title="Unread Messages"
        value={unreadMessagesCount.toString()}
        icon={<MessageSquare className="h-4 w-4 text-muted-foreground" />}
      />
      <DashboardStatCard
        title="Earnings"
        value={totalEarnings.toLocaleString("en-US", {
          style: "currency",
          currency: "EUR",
        })}
        icon={<Euro className="h-4 w-4 text-muted-foreground" />}
        description={`${earningsIncrease.toFixed(2)}% from last year`}
      />
    </div>
  );
};

export default OverviewStats;
