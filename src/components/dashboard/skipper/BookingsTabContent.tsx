import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingDetailsDialog } from "@/components/bookings/BookingDetailsDialog";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { updateBookingStatus, type BookingRow } from "@/integrations/supabase/util/charter";
import { getUserName } from "@/integrations/supabase/util/skipper";
import { mockSkipperBookings } from "@/components/dashboard/mockDemoBookings";
import { CalendarDays, Clock, Eye, MapPin, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const labelStatus = (status: string) => {
  const map: Record<string, string> = {
    pending: "Pending",
    expired: "Expired",
    confirmed: "Confirmed",
    active: "Active",
    completed: "Completed",
    cancelled: "Cancelled",
    declined: "Declined",
  };
  return map[status] ?? status;
};

const leftStripe = (status: string) => {
  switch (status) {
    case "pending":
      return "border-l-4 border-l-yellow-500";
    case "expired":
      return "border-l-4 border-l-blue-300";
    case "confirmed":
      return "border-l-4 border-l-emerald-600";
    case "active":
      return "border-l-4 border-l-blue-500";
    case "completed":
      return "border-l-4 border-l-emerald-600";
    case "cancelled":
      return "border-l-4 border-l-zinc-500";
    case "declined":
      return "border-l-4 border-l-red-500";
    default:
      return "border-l-4 border-l-zinc-300";
  }
};

const badgeClass = (status: string) => {
  switch (status) {
    case "pending":
      return "bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-yellow-500/20";
    case "confirmed":
    case "active":
    case "completed":
      return "bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20";
    case "cancelled":
    case "declined":
    case "expired":
      return "bg-red-500/10 text-red-600 hover:bg-red-500/20 border-red-500/20";
    default:
      return "bg-zinc-500/10 text-zinc-600 border-zinc-500/20";
  }
};

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

const BookingsTabContent = () => {
  const [activeBookingTab, setActiveBookingTab] = useState("requested");
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<BookingRow | null>(null);

  const { user } = useAuth();
  const { toast } = useToast();

  const fetchBookings = async () => {
    if (!user?.id) return;
    setIsLoading(true);

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("skipper_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching bookings:", error);
      setIsLoading(false);
      return;
    }

    const rows = (data ?? []) as BookingRow[];
    const isDemo = user.id === import.meta.env.VITE_SKIPPER_DEMO_USER_ID;
    const finalRows = rows.length === 0 && isDemo ? mockSkipperBookings : rows;
    setBookings(finalRows);

    // Resolve charter names
    const charterIds = [...new Set(finalRows.map((b) => b.charter_id).filter(Boolean) as string[])];
    const resolved: Record<string, string> = {};
    await Promise.all(
      charterIds.map(async (id) => {
        const name = await getUserName(id);
        resolved[id] = name ?? "Charter";
      })
    );
    setNames(resolved);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchBookings();
  }, [user?.id]);

  const requested = useMemo(
    () => bookings.filter((b) => b.status === "pending" || b.status === "cancelled" || b.status === "declined"),
    [bookings]
  );

  function parseLocalDate(iso: string): Date {
    const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function getDisplayStatus(b: BookingRow): string {
    if (b.status === "pending" && b.expiry_date && new Date(b.expiry_date).getTime() <= Date.now()) {
      return "expired";
    }
    if (b.status !== "confirmed") return b.status ?? "pending";
    if (!b.start_date) return "confirmed";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = parseLocalDate(b.start_date);
    const end = b.end_date ? parseLocalDate(b.end_date) : new Date(start);
    end.setHours(23, 59, 59, 999);
    if (today > end) return "completed";
    if (today >= start) return "active";
    return "confirmed";
  }

  const confirmed = useMemo(() => {
    const list = bookings.filter((b) =>
      ["confirmed", "active", "completed"].includes(b.status ?? "")
    );
    const statusPriority: Record<string, number> = {
      active: 0,
      confirmed: 1,
      completed: 2,
      cancelled: 3,
    };
    return [...list].sort((a, b) => {
      const pa = statusPriority[getDisplayStatus(a)] ?? 99;
      const pb = statusPriority[getDisplayStatus(b)] ?? 99;
      if (pa !== pb) return pa - pb;
      const toTime = (d?: string | null) => {
        const t = d ? Date.parse(d) : NaN;
        return Number.isFinite(t) ? t : Number.POSITIVE_INFINITY;
      };
      return toTime(a.start_date) - toTime(b.start_date);
    });
  }, [bookings]);

  const isMock = (id: string) => id.startsWith("mock-");

  const handleAccept = async (id: string) => {
    try {
      if (!isMock(id)) await updateBookingStatus(id, "confirmed");
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "confirmed" } : b))
      );
      toast({ title: "Booking accepted" });
    } catch {
      toast({ title: "Failed to accept booking", variant: "destructive" });
    }
  };

  const handleDecline = async (id: string) => {
    try {
      if (!isMock(id)) await updateBookingStatus(id, "declined");
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "declined" } : b))
      );
      toast({ title: "Booking request declined" });
    } catch {
      toast({ title: "Failed to decline booking", variant: "destructive" });
    }
  };


  const BookingCard = ({ booking, showAccept }: { booking: BookingRow; showAccept?: boolean }) => {
    const charterName = booking.charter_id ? (names[booking.charter_id] ?? "Charter") : "Charter";
    const status = booking.status ?? "pending";
    const displayStatus = getDisplayStatus(booking);
    const expiry = booking.expiry_date
      ? (() => {
          const diff = new Date(booking.expiry_date).getTime() - Date.now();
          if (diff <= 0) return "Expired";
          const h = Math.floor(diff / 1000 / 60 / 60);
          const m = Math.floor((diff / 1000 / 60) % 60);
          return h > 0 ? `Expires in ${h}h` : `Expires in ${m}m`;
        })()
      : null;

    return (
      <div className={["rounded-2xl border bg-card p-4 shadow-sm", leftStripe(displayStatus)].join(" ")}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <Avatar>
              <AvatarFallback>CH</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h3 className="font-medium truncate">{charterName}</h3>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{booking.starting_marina ?? "—"}</span>
                {expiry && status === "pending" && (
                  <span className="inline-flex items-center gap-1 text-xs text-amber-500 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-full shrink-0">
                    <Clock className="h-3 w-3" />
                    {expiry}
                  </span>
                )}
              </div>
            </div>
          </div>
          <Badge
            className={badgeClass(status)}
          >
            {labelStatus(displayStatus)}
          </Badge>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Vessel</p>
            <p className="truncate">{booking.vessel_name ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Budget</p>
            <p>{booking.budget != null ? `€${booking.budget.toLocaleString()}` : "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Dates</p>
            <p>{formatDate(booking.start_date) + " to " + formatDate(booking.end_date)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Guests</p>
            <p className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              <span>{booking.guests ?? "—"}</span>
            </p>
          </div>
          {booking.optional_note && (
            <div className="col-span-2">
              <p className="text-muted-foreground">Note</p>
              <p className="whitespace-pre-wrap">{booking.optional_note}</p>
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            className="rounded-xl"
            onClick={() => { setSelectedBooking(booking); setDetailsOpen(true); }}
          >
            <Eye className="h-3.5 w-3.5 mr-1.5" />
            View Details
          </Button>
          {showAccept && status === "pending" && displayStatus !== "expired" && (
            <>
              <Button
                size="sm"
                onClick={() => handleAccept(booking.id)}
                className="rounded-xl transition-transform hover:scale-105 bg-green-500 hover:bg-green-600"
              >
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="rounded-xl transition-transform hover:scale-105 text-red-500 border-red-200 hover:bg-red-50 hover:border-red-300"
                onClick={() => handleDecline(booking.id)}
              >
                Decline
              </Button>
            </>
          )}
        </div>
      </div>
    );
  };

  const EmptyState = ({ message, sub }: { message: string; sub: string }) => (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-3 text-muted-foreground">
            <CalendarDays className="mx-auto h-12 w-12 opacity-50" />
          </div>
          <p className="text-lg font-medium">{message}</p>
          <p className="text-sm text-muted-foreground mt-1">{sub}</p>
        </div>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground text-sm">
        Loading bookings…
      </div>
    );
  }

  return (
    <>
    <BookingDetailsDialog
      open={detailsOpen}
      onOpenChange={setDetailsOpen}
      booking={selectedBooking}
      onClose={() => setDetailsOpen(false)}
      isCharter={false}
    />
    <Tabs value={activeBookingTab} onValueChange={setActiveBookingTab}>
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="requested">Requested Bookings</TabsTrigger>
        <TabsTrigger value="confirmed">Confirmed Bookings</TabsTrigger>
      </TabsList>

      <TabsContent value="requested" className="space-y-4">
        {requested.length === 0 ? (
          <EmptyState
            message="No booking requests yet"
            sub="Requested bookings will show up here"
          />
        ) : (
          requested.map((b) => <BookingCard key={b.id} booking={b} showAccept />)
        )}
      </TabsContent>

      <TabsContent value="confirmed" className="space-y-4">
        {confirmed.length === 0 ? (
          <EmptyState
            message="No confirmed bookings yet"
            sub="Confirmed bookings will show up here"
          />
        ) : (
          confirmed.map((b) => <BookingCard key={b.id} booking={b} />)
        )}
      </TabsContent>
    </Tabs>
    </>
  );
};

export default BookingsTabContent;
