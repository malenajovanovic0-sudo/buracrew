import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, MessageSquare, Users, Star } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { useMessages } from "@/hooks/useMessages";

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  description?: string;
}

const StatCard = ({ title, value, icon, description }: StatCardProps) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </CardContent>
  </Card>
);

const DashboardStats = () => {
  const { user } = useAuth();
  const { data: messagesMap = new Map() } = useMessages(user?.role === "charter");
  const [isLoading, setIsLoading] = useState(true);
  const [activeBookings, setActiveBookings] = useState(0);
  const [pendingBookings, setPendingBookings] = useState(0);
  const [crewHired, setCrewHired] = useState(0);

  useEffect(() => {
    if (!user?.id) return;

    const fetchStats = async () => {
      setIsLoading(true);
      try {
        // Fetch booking stats
        const { data: confirmedBookings, error: confirmedError } =
          await supabase
            .from("bookings")
            .select("id")
            .eq(user.role === "skipper" ? "skipper_id" : "charter_id", user.id)
            .eq("status", "confirmed");

        if (confirmedError) throw confirmedError;

        const { data: pendingBookings, error: pendingError } = await supabase
          .from("bookings")
          .select("id")
          .eq(user.role === "skipper" ? "skipper_id" : "charter_id", user.id)
          .eq("status", "pending");

        if (pendingError) throw pendingError;

        // Calculate crew hiring stats based on user role
        let crewCount = 0;

        if (user.role === "charter") {
          // For charter: count unique skippers they've booked
          const { data: uniqueSkippers, error: skippersError } = await supabase
            .from("bookings")
            .select("skipper_id")
            .eq("charter_id", user.id)
            .eq("status", "confirmed");

          if (!skippersError) {
            // Get unique skipper IDs
            const uniqueSkipperIds = [
              ...new Set(uniqueSkippers.map((b) => b.skipper_id)),
            ];
            crewCount = uniqueSkipperIds.length;
          }
        } else if (user.role === "skipper") {
          // For skipper: count unique charters who've booked them
          const { data: uniqueCharters, error: chartersError } = await supabase
            .from("bookings")
            .select("charter_id")
            .eq("skipper_id", user.id)
            .eq("status", "confirmed");

          if (!chartersError) {
            // Get unique charter IDs
            const uniqueCharterIds = [
              ...new Set(uniqueCharters.map((b) => b.charter_id)),
            ];
            crewCount = uniqueCharterIds.length;
          }
        }

        setActiveBookings(confirmedBookings?.length || 0);
        setPendingBookings(pendingBookings?.length || 0);
        setCrewHired(crewCount);
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [user?.id, user?.role]);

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
      <StatCard
        title="Active Bookings"
        value={activeBookings.toString()}
        icon={<CalendarDays className="h-4 w-4 text-muted-foreground" />}
        description={
          pendingBookings > 0
            ? `${pendingBookings} pending confirmation`
            : undefined
        }
      />
      <StatCard
        title={user?.role === "charter" ? "Crew Hired" : "Clients Worked With"}
        value={crewHired.toString()}
        icon={<Users className="h-4 w-4 text-muted-foreground" />}
        description="In the last 12 months"
      />
      <StatCard
        title="Unread Messages"
        value={(() => {
          let count = 0;
          if (messagesMap && user?.id) {
            Array.from(messagesMap.values()).forEach((msgs) => {
              msgs.forEach((m) => {
                if (!m.sentByMe && (m.read === null || !m.read[user.id])) count++;
              });
            });
          }
          return count.toString();
        })()}
        icon={<MessageSquare className="h-4 w-4 text-muted-foreground" />}
      />
      <StatCard
        title="Reviews Given"
        value="0"
        icon={<Star className="h-4 w-4 text-muted-foreground" />}
      />
    </div>
  );
};

export default DashboardStats;
