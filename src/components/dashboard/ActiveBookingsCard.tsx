import { MOCK_USER_NAMES, mockCharterBookings } from "@/components/dashboard/mockDemoBookings";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import {
  getCharterBookings,
  type BookingRow,
} from "@/integrations/supabase/util/charter";
import { getUserName } from "@/integrations/supabase/util/skipper";
import { CalendarDays, Map as MapIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  confirmed: "Upcoming",
  live: "Live",
  active: "Live",
};

const STATUS_ORDER: Record<string, number> = {
  live: 0,
  active: 0,
  confirmed: 1,
  pending: 2,
};

function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

function getDisplayStatus(booking: BookingRow): string {
  if (booking.status !== "confirmed") return booking.status ?? "pending";
  if (!booking.start_date) return "confirmed";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = parseLocalDate(booking.start_date);
  const end = booking.end_date ? parseLocalDate(booking.end_date) : new Date(start);
  end.setHours(23, 59, 59, 999);
  if (today >= start && today <= end) return "live";
  return "confirmed";
}

const ACTIVE_STATUSES = new Set(["active", "confirmed", "pending"]);

const formatDateOnly = (value?: string | null) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const ActiveBookingsCard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setBookings([]);
      setNames({});
      setIsLoading(false);
      return;
    }

    const fetchBookings = async () => {
      setIsLoading(true);

      const allBookings = await getCharterBookings(user.id);
      const isCharterDemo = user.id === import.meta.env.VITE_CHARTER_DEMO_USER_ID || user.id === import.meta.env.VITE_CHARTER_DEMO_USER_ID_2;
      const source = isCharterDemo ? mockCharterBookings : allBookings;
      const rows = source.filter((booking) =>
        ACTIVE_STATUSES.has(String(booking.status ?? "").toLowerCase())
      );

      setBookings(rows);

      const skipperIds = [
        ...new Set(
          rows.map((b) => b.skipper_id).filter(Boolean) as string[]
        ),
      ];

      const resolved: Record<string, string> = {};

      await Promise.all(
        skipperIds.map(async (id) => {
          if (MOCK_USER_NAMES[id]) { resolved[id] = MOCK_USER_NAMES[id]; return; }
          const name = await getUserName(id);
          resolved[id] = name ?? "Skipper";
        })
      );

      setNames(resolved);
      setIsLoading(false);
    };

    fetchBookings();
  }, [user?.id]);

  const sorted = useMemo(() => {
    return [...bookings].sort((a, b) => {
      const sa = STATUS_ORDER[getDisplayStatus(a)] ?? 99;
      const sb = STATUS_ORDER[getDisplayStatus(b)] ?? 99;

      if (sa !== sb) return sa - sb;

      const aDate = a.start_date ? new Date(a.start_date).getTime() : Infinity;
      const bDate = b.start_date ? new Date(b.start_date).getTime() : Infinity;

      return aDate - bDate;
    });
  }, [bookings]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Bookings</CardTitle>
        <CardDescription>Your current and upcoming crew bookings</CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <div className="max-h-[420px] space-y-4 overflow-y-auto px-6 py-4">
          {isLoading ? (
            <>
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </>
          ) : sorted.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active bookings</p>
          ) : (
            sorted.map((booking) => {
              const skipperName = booking.skipper_id
                ? names[booking.skipper_id] ?? "Skipper"
                : "Skipper";

              const displayStatus = getDisplayStatus(booking);

              return (
                <div
                  key={booking.id}
                  className="flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium">{skipperName}</p>

                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapIcon className="mr-1 h-3 w-3" />
                      <span>{booking.vessel_name ?? "—"}</span>
                    </div>

                    <div className="flex items-center text-sm text-muted-foreground">
                      <CalendarDays className="mr-1 h-3 w-3" />
                      <span>
                        {booking.start_date && booking.end_date
                          ? `${formatDateOnly(booking.start_date)} to ${formatDateOnly(booking.end_date)}`
                          : formatDateOnly(booking.start_date || booking.end_date)}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="mb-1 text-sm font-medium">
                      {booking.budget != null
                        ? `€${booking.budget.toLocaleString()}`
                        : "—"}
                    </div>

                    <Badge
                      className={
                        displayStatus === "pending"
                          ? "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 border-yellow-500/20"
                          : "bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20"
                      }
                    >
                      {STATUS_LABEL[displayStatus] ?? displayStatus}
                    </Badge>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ActiveBookingsCard;