import { croatianMarinas } from "@/components/dashboard/crew-search/BasicSearchFields";
import { MOCK_CHARTER_NAME, MOCK_SKIPPER_BY_ID, mockCharterBookings } from "@/components/dashboard/mockDemoBookings";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  getBookedSkipperIdsForTrip,
  getCharterBookings,
  getDismissedWarningIds,
  getSearchFiltersForTrip,
  getSkipperBookings,
  updateBookingStatus,
  updateDismissedWarningIds,
  type BookingRow,
} from "@/integrations/supabase/util/charter";
import { batchGetProfilePhotoUrls, getCharterReviews, getSkipperReviews, getUserName, sendMessage as sendSupabaseMessage, submitSkipperReview, type SkipperReview } from "@/integrations/supabase/util/skipper";
import { CalendarDays, Clock, Eye, MapPin, MessageSquare, Send, Star, Users, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookingDetailsDialog } from "../bookings/BookingDetailsDialog";
import { pushCachedMessage } from "./messages/messageCache";
import type { MessageProps as ChatMessageProps } from "./messages/types";

interface BookingsListProps {
  /**
 * true = charter user viewing bookings (show skipper as the "counterparty")
 * false = skipper viewing bookings (show charter as the "counterparty")
 */
  isCharter?: boolean;
  adminViewUserId?: string;
  readOnly?: boolean;
  onChildDialogOpen?: (isOpen: boolean) => void;
}

/**
 * Map booking statuses → tab buckets
 *   Live  → active
 *   upcoming → pending | confirmed
 *   completed → completed | cancelled
 */
type TabKey = "ongoing" | "upcoming" | "completed";

const TAB_LABELS: Record<TabKey, string> = {
  ongoing: "Live",
  upcoming: "Upcoming",
  completed: "Completed",
};

function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

function isLiveNow(booking: BookingRow): boolean {
  if (!booking.start_date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = parseLocalDate(booking.start_date);
  const end = booking.end_date ? parseLocalDate(booking.end_date) : new Date(start);
  end.setHours(23, 59, 59, 999);
  return today >= start && today <= end;
}

function isPast(booking: BookingRow): boolean {
  if (!booking.end_date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = parseLocalDate(booking.end_date);
  end.setHours(23, 59, 59, 999);
  return today > end;
}

function statusToTab(booking: BookingRow): TabKey {
  const status = booking.status;
  if (status === "active") return "ongoing";
  if (status === "confirmed") {
    if (isPast(booking)) return "completed";
    return isLiveNow(booking) ? "ongoing" : "upcoming";
  }
  if (status === "pending" || status === "cancelled" || status === "declined") return "upcoming";
  return "completed";
}

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  return iso.slice(0, 10);
}

function formatDateRange(start?: string | null, end?: string | null) {
  const s = formatDate(start);
  const e = formatDate(end);
  if (s === "—" && e === "—") return "—";
  if (e === "—") return s;
  if (s === "—") return e;
  return `${s} – ${e}`;
}

function skipperStatusBadge(status: string | null, isExpired = false) {
  switch (status) {
    case "confirmed":
    case "active":
      return { label: "Accepted", className: "bg-green-500/10 text-green-600 border-green-500/20" };
    case "cancelled":
      return { label: "Cancelled", className: "bg-red-500/20 text-red-400 border border-red-500/30" };
    case "declined":
      return { label: "Declined", className: "bg-red-500/20 text-red-400 border border-red-500/30" };
    case "completed":
      return { label: "Completed", className: "bg-blue-500/10 text-blue-600 border-blue-500/20" };
    case "expired":
      return { label: "Expired", className: "bg-red-500/10 text-red-600 border-red-500/20" };
    default:
      return { label: "Pending", className: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" };
  }
}


import { getAdminCharterBookings, getAdminSkipperBookings } from "@/integrations/supabase/util/admin";

const BookingsList = ({ isCharter = false, adminViewUserId, readOnly = false, onChildDialogOpen }: BookingsListProps) => {
  const [tab, setTab] = useState<TabKey>("upcoming");
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<BookingRow | null>(null);
  const [messageOpen, setMessageOpen] = useState(false);
  const [messageRecipient, setMessageRecipient] = useState<{ id: string; name: string } | null>(null);
  const [messageText, setMessageText] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewBooking, setReviewBooking] = useState<BookingRow | null>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [viewReviewOpen, setViewReviewOpen] = useState(false);
  const [viewReviewData, setViewReviewData] = useState<(SkipperReview & { booking_id: string }) | null>(null);
  const [reviewerName, setReviewerName] = useState<string>("");

  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [buraIds, setBuraIds] = useState<Record<string, string>>({});
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [reviewsByBookingId, setReviewsByBookingId] = useState<Record<string, SkipperReview & { booking_id: string }>>({});
  const [confirmCancel, setConfirmCancel] = useState<{ type: "request" | "trip"; id?: string; tripGroup?: BookingRow[] } | null>(null);
  const [dismissedWarnings, setDismissedWarnings] = useState<Record<string, string[]>>({});

  const anyDialogOpen = open || !!confirmCancel || messageOpen || reviewOpen || viewReviewOpen;
  useEffect(() => {
    if (onChildDialogOpen) {
      onChildDialogOpen(anyDialogOpen);
    }
  }, [anyDialogOpen, onChildDialogOpen]);

  const dismissWarning = (tripKey: string, bookingIds: string[], isMock: boolean) => {
    setDismissedWarnings((prev) => {
      const existing = prev[tripKey] ?? [];
      const merged = [...new Set([...existing, ...bookingIds])];
      if (!isMock) {
        const tripId = Number(tripKey);
        if (!isNaN(tripId)) updateDismissedWarningIds(tripId, merged);
      }
      return { ...prev, [tripKey]: merged };
    });
  };

  const resolveName = (id: string | null | undefined) => {
    if (!id) return "—";
    if (id in names) return names[id] || "Unknown";
    return "Loading…";
  };

  // When the charter clicks "Find skippers now" on an expired booking:
  // 1. Fetch the search filters they originally used (so the search form is pre-filled)
  // 2. Fetch the list of skippers to hide (already booked or declined for this trip)
  // 3. Remember which trip this is for (so the booking form auto-selects it)
  // 4. Send the charter to the Browse Skippers tab with everything ready to go
  const handleBookOtherSkippers = async (booking: BookingRow) => {
    let prefillFilters: Record<string, any> | null = null;
    let excludeSkipperIds: string[] = [];

    if (booking.id.startsWith("mock-")) {
      // For mock data: derive filters from the booking itself and exclude skippers
      // from the same mock trip (those with the same charter_trip_id that aren't expired/cancelled)
      const tripSkippers = mockCharterBookings
        .filter((b) => b.charter_trip_id === booking.charter_trip_id && b.skipper_id)
        .map((b) => MOCK_SKIPPER_BY_ID[b.skipper_id!])
        .filter(Boolean);
      const license = tripSkippers[0]?.skipper_license;

      const marinaValue = croatianMarinas.find((m) => m.label === booking.starting_marina)?.value ?? "";
      prefillFilters = {
        vesselType: booking.boat_type ? [booking.boat_type] : [],
        destination: marinaValue,
        dateRangeFrom: booking.start_date ?? undefined,
        dateRangeTo: booking.end_date ?? undefined,
        selectedLicenses: license ? [license] : [],
      };
      const now = Date.now();
      excludeSkipperIds = mockCharterBookings
        .filter((b) => {
          if (b.charter_trip_id !== booking.charter_trip_id) return false;
          if (b.status === "cancelled" || b.status === "declined") return false;
          if (b.status === "pending" && b.expiry_date && new Date(b.expiry_date).getTime() <= now) return false;
          return true;
        })
        .map((b) => {
          const crew = b.skipper_id ? MOCK_SKIPPER_BY_ID[b.skipper_id] : null;
          return crew ? String(crew.id) : null;
        })
        .filter(Boolean) as string[];
      // Set sessionStorage so the booking form auto-selects this mock trip
      if (booking.charter_trip_id != null) {
        try { sessionStorage.setItem("book-other-skippers-trip-id", String(booking.charter_trip_id)); } catch { /* ignore */ }
      }
    } else if (booking.charter_trip_id) {
      [prefillFilters, excludeSkipperIds] = await Promise.all([
        getSearchFiltersForTrip(booking.charter_trip_id),
        getBookedSkipperIdsForTrip(booking.charter_trip_id),
      ]);
      try { sessionStorage.setItem("book-other-skippers-trip-id", String(booking.charter_trip_id)); } catch { /* ignore */ }
    }

    navigate("?tab=browse-skippers", { state: { prefillFilters, excludeSkipperIds } });
  };

  useEffect(() => {
    const targetUserId = adminViewUserId || user?.id;
    if (!targetUserId) return;
    const fetch = async () => {
      let rows: BookingRow[];
      if (adminViewUserId) {
        rows = isCharter
          ? await getAdminCharterBookings(targetUserId)
          : await getAdminSkipperBookings(targetUserId);
      } else {
        rows = isCharter
          ? await getCharterBookings(targetUserId)
          : await getSkipperBookings(targetUserId);
      }

      const isCharterDemo = !adminViewUserId && isCharter && (user?.id === import.meta.env.VITE_CHARTER_DEMO_USER_ID || user?.id === import.meta.env.VITE_CHARTER_DEMO_USER_ID_2);
      const finalRows = rows.length === 0 && isCharterDemo ? mockCharterBookings : rows;

      // For charter, pre-load dismissed warning IDs before rendering so warnings don't flash
      if (isCharter && !adminViewUserId) {

        const realTripIds = [...new Set(
          finalRows
            .filter((b) => b.charter_trip_id != null && !b.id.startsWith("mock-"))
            .map((b) => b.charter_trip_id!)
        )];
        if (realTripIds.length > 0) {
          const map = await getDismissedWarningIds(realTripIds);
          const stringMap: Record<string, string[]> = {};
          for (const [id, ids] of Object.entries(map)) stringMap[id] = ids;
          setDismissedWarnings(stringMap);
        }
      }

      setBookings(finalRows);

      // Resolve counterparty names and skipper BURA-IDs in parallel
      const ids = [...new Set(
        finalRows.map((b) => isCharter ? b.skipper_id : b.charter_id).filter(Boolean) as string[]
      )];
      const skipperIds = [...new Set(finalRows.map((b) => b.skipper_id).filter(Boolean) as string[])];

      // Pre-populate from mock data so mock IDs never need a Supabase round-trip
      const mockNameMap: Record<string, string> = {};
      const mockBuraMap: Record<string, string> = {};
      for (const id of ids) {
        const mock = MOCK_SKIPPER_BY_ID[id];
        if (mock) { mockNameMap[id] = mock.name; mockBuraMap[id] = String(mock.BURA_ID); }
        else if (id === "00000000-0000-0000-0000-000000000101") mockNameMap[id] = MOCK_CHARTER_NAME;
      }
      for (const id of skipperIds) {
        const mock = MOCK_SKIPPER_BY_ID[id];
        if (mock) mockBuraMap[id] = String(mock.BURA_ID);
      }

      const realIds = ids.filter((id) => !mockNameMap[id]);
      const realSkipperIds = skipperIds.filter((id) => !mockBuraMap[id]);

      const [resolved, buraIdMap] = await Promise.all([
        (async () => {
          const map: Record<string, string> = { ...mockNameMap };
          await Promise.all(realIds.map(async (id) => {
            const name = await getUserName(id);
            map[id] = (name || "").trim() || "Unknown";
          }));
          return map;
        })(),
        (async () => {
          const map: Record<string, string> = { ...mockBuraMap };
          if (realSkipperIds.length > 0) {
            const { data } = await supabase
              .from("skipper_info")
              .select("id, BURA_ID")
              .in("id", realSkipperIds);
            for (const row of data ?? []) {
              if (row.BURA_ID) map[row.id] = row.BURA_ID;
            }
          }
          return map;
        })(),
      ]);

      setNames(resolved);
      setBuraIds(buraIdMap);

      // Fetch profile photos for real skippers (mock ones use avatar from MOCK_SKIPPER_BY_ID)
      const realPhotoIds = skipperIds.filter((id) => !MOCK_SKIPPER_BY_ID[id]);
      // Also fetch charter photos when the counterparty is a charter (skipper view / admin viewing skipper)
      const charterPhotoIds = !isCharter ? ids.filter((id) => !MOCK_SKIPPER_BY_ID[id]) : [];
      const allPhotoIds = [...new Set([...realPhotoIds, ...charterPhotoIds])];
      if (allPhotoIds.length > 0) {
        batchGetProfilePhotoUrls(allPhotoIds).then(setPhotoUrls);
      }

      if (isCharter) {
        const charterId = adminViewUserId || user.id;
        const charterReviews = await getCharterReviews(charterId);
        const byBooking: Record<string, SkipperReview & { booking_id: string }> = {};
        for (const r of charterReviews) byBooking[r.booking_id] = r;
        setReviewsByBookingId(byBooking);
      }

      if (!isCharter && adminViewUserId) {
        const skipperReviews = await getSkipperReviews(adminViewUserId);
        const byBooking: Record<string, SkipperReview & { booking_id: string }> = {};
        for (const r of skipperReviews) byBooking[r.booking_id] = r;
        setReviewsByBookingId(byBooking);
      }
    };
    fetch();
  }, [user?.id, isCharter, adminViewUserId]);

  const handleCancel = async (id: string) => {
    try {
      await updateBookingStatus(id, "cancelled");
      setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status: "cancelled" } : b));
      setSelected((prev) => prev?.id === id ? { ...prev, status: "cancelled" } : prev);
      toast({ title: "Booking cancelled" });
    } catch {
      toast({ title: "Failed to cancel", variant: "destructive" });
    }
  };

  const STATUS_SORT_ORDER: Record<string, number> = {
    confirmed: 0,
    active: 0,
    pending: 1,
    completed: 2,
    cancelled: 99,
  };

  const filteredBookings = useMemo(
    () =>
      bookings
        .filter((b) => statusToTab(b) === tab)
        .sort((a, b) => (STATUS_SORT_ORDER[a.status ?? ""] ?? 99) - (STATUS_SORT_ORDER[b.status ?? ""] ?? 99)),
    [bookings, tab]
  );

  // Group bookings by charter_trip_id for charter view
  interface TripGroup {
    charter_trip_id: number | null;
    representative: BookingRow;
    skippers: BookingRow[];
  }

  function groupByTrip(bookings: BookingRow[]): TripGroup[] {
    const grouped = new Map<number, BookingRow[]>();
    const solo: BookingRow[] = [];
    for (const b of bookings) {
      if (b.charter_trip_id != null) {
        const arr = grouped.get(b.charter_trip_id) ?? [];
        arr.push(b);
        grouped.set(b.charter_trip_id, arr);
      } else {
        solo.push(b);
      }
    }
    const result: TripGroup[] = [];
    grouped.forEach((skippers, charter_trip_id) => {
      skippers.sort((a, b) => (STATUS_SORT_ORDER[a.status ?? ""] ?? 99) - (STATUS_SORT_ORDER[b.status ?? ""] ?? 99));
      result.push({ charter_trip_id, representative: skippers[0], skippers });
    });
    for (const b of solo) {
      result.push({ charter_trip_id: null, representative: b, skippers: [b] });
    }
    return result;
  }

  const tripGroups = useMemo(() => {
    if (!isCharter) return [];
    return groupByTrip(filteredBookings);
  }, [isCharter, filteredBookings]);

  const openDetails = (booking: BookingRow) => {
    setSelected(booking);
    setOpen(true);
  };

  const openMessageDialog = (recipientId: string | null) => {
    if (!recipientId) return;
    setMessageRecipient({ id: recipientId, name: resolveName(recipientId) });
    setMessageText("");
    setMessageOpen(true);
  };
  const openReviewDialog = (booking: BookingRow) => {
    setReviewBooking(booking);
    setReviewRating(0);
    setReviewHover(0);
    setReviewText("");
    setReviewOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!reviewRating || !reviewText.trim() || !reviewBooking?.skipper_id || !user?.id) return;
    const { success } = await submitSkipperReview(
      reviewBooking.skipper_id,
      user.id,
      reviewBooking.id,
      reviewRating,
      reviewText.trim()
    );
    if (!success) {
      toast({ title: "Failed to submit review", variant: "destructive" });
      return;
    }
    setReviewsByBookingId((prev) => ({
      ...prev,
      [reviewBooking.id]: {
        id: "",
        created_at: new Date().toISOString(),
        charter_id: user.id,
        booking_id: reviewBooking.id,
        rating: reviewRating,
        review: reviewText.trim() || null,
      },
    }));
    setReviewOpen(false);
    setReviewText("");
    setReviewRating(0);
    toast({
      title: "Review submitted",
      description: `Your ${reviewRating}-star review has been submitted. Thank you!`,
    });
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !messageRecipient || !user?.id) return;
    const chatMsg: ChatMessageProps = {
      id: `booking-msg-${Date.now()}`,
      message: messageText.trim(),
      sent_at: new Date(),
      from_user_id: user.id,
      from_user_name: user.name ?? "You",
      to_user_id: messageRecipient.id,
      sentByMe: true,
      read: { [messageRecipient.id]: false },
      pinned: false,
      avatar: undefined,
      phone_number: undefined,
    };
    pushCachedMessage(messageRecipient.id, chatMsg);
    await sendSupabaseMessage(user.id, messageRecipient.id, messageText.trim());
    setMessageOpen(false);
    setMessageText("");
    toast({ title: "Message sent", description: `Your message was sent to ${messageRecipient.name}.` });
  };

  const tabs: TabKey[] = ["upcoming", "ongoing", "completed"];

  return (
    <div className="space-y-5">
      {/* Tab Bar */}
      <div className="flex gap-1 rounded-xl bg-muted/50 p-1 w-fit">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === t
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
              }`}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Cards */}
      {isCharter ? (
        // CHARTER: grouped by trip
        tripGroups.length > 0 ? (
          <div className="space-y-4">
            {tripGroups.map((group) => {
              const rep = group.representative;
              const locationText = rep.starting_marina ?? "—";
              const vesselInitials = (rep.vessel_name ?? "??")
                .split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();

              return (
                <div key={group.charter_trip_id ?? rep.id} className="rounded-2xl border bg-card overflow-hidden shadow-sm">
                  {/* Trip header */}
                  <div className="px-5 pt-5 pb-4 border-b">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <span className="text-sm font-semibold text-primary">{vesselInitials}</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-base leading-tight">{rep.vessel_name ?? "Unnamed Vessel"}</h3>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
                            <MapPin className="h-3 w-3" />
                            <span>{locationText}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap justify-end">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted text-xs text-muted-foreground">
                          <CalendarDays className="h-3 w-3" />
                          {formatDateRange(rep.start_date, rep.end_date)}
                        </span>
                        {rep.guests && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted text-xs text-muted-foreground">
                            <Users className="h-3 w-3" />
                            {rep.guests} guests{rep.budget != null ? ` · €${rep.budget.toLocaleString()}` : ""}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expiry warnings */}
                  {(() => {
                    const now = Date.now();
                    const tripKey = String(group.charter_trip_id ?? rep.id);
                    const isMock = group.skippers.some((b) => b.id.startsWith("mock-"));
                    const dismissedIds = new Set(dismissedWarnings[tripKey] ?? []);

                    const expiringSoon = group.skippers.filter((b) => {
                      if (b.status !== "pending" || !b.expiry_date) return false;
                      const diff = new Date(b.expiry_date).getTime() - now;
                      return diff > 0 && diff <= 8 * 3600_000;
                    });
                    const expired = group.skippers.filter((b) => {
                      if (b.status === "declined" || b.status === "cancelled") return true;
                      if (b.status !== "pending" || !b.expiry_date) return false;
                      return new Date(b.expiry_date).getTime() <= now;
                    });

                    // Only show bookings that weren't visible when the charter last dismissed
                    const visibleExpiringSoon = expiringSoon.filter((b) => !dismissedIds.has(b.id));
                    const visibleExpired = expired.filter((b) => !dismissedIds.has(b.id));
                    const allVisibleIds = [...visibleExpiringSoon, ...visibleExpired].map((b) => b.id);
                    const showAny = visibleExpiringSoon.length > 0 || visibleExpired.length > 0;

                    return showAny && !readOnly ? (
                      <>
                        {visibleExpiringSoon.length > 0 && visibleExpired.length === 0 && (
                          <div className="flex items-center justify-between gap-2 px-5 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-700 text-xs">
                            <div className="flex items-center gap-2">
                              <Clock className="h-3.5 w-3.5 shrink-0" />
                              <span>{visibleExpiringSoon.length} skipper request{visibleExpiringSoon.length > 1 ? "s are" : " is"} expiring soon</span>
                            </div>
                            <button onClick={() => dismissWarning(tripKey, allVisibleIds, isMock)} className="shrink-0 font-medium text-amber-700 border border-amber-400 rounded-full px-2.5 py-0.5 hover:bg-amber-100 transition-colors">
                              Already sorted ✓
                            </button>
                          </div>
                        )}
                        {visibleExpired.length > 0 && (
                          <div className="flex items-center justify-between gap-2 px-5 py-2.5 bg-red-50 border-b border-red-200 text-red-700 text-xs">
                            <div className="flex items-center gap-2">
                              <XCircle className="h-3.5 w-3.5 shrink-0" />
                              <span>{visibleExpired.length} skipper request{visibleExpired.length > 1 ? "s have" : " has"} expired, been declined or cancelled. Do you want to book another skipper?</span>
                            </div>
                            <button onClick={() => dismissWarning(tripKey, allVisibleIds, isMock)} className="shrink-0 font-medium text-red-700 border border-red-400 rounded-full px-2.5 py-0.5 hover:bg-red-100 transition-colors">
                              Already sorted ✓
                            </button>
                          </div>
                        )}
                      </>
                    ) : null;
                  })()}

                  {/* Skipper rows */}
                  <div className="divide-y">
                    {group.skippers.map((booking) => {
                      const skipperName = resolveName(booking.skipper_id);
                      const skipperInitials = skipperName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
                      const displayStatus = booking.status === "confirmed" && isPast(booking) ? "completed" : booking.status;
                      const expiry = booking.expiry_date
                        ? (() => {
                          const diff = new Date(booking.expiry_date).getTime() - Date.now();
                          if (diff <= 0) return "Expired";
                          const h = Math.floor(diff / 1000 / 60 / 60);
                          const m = Math.floor((diff / 1000 / 60) % 60);
                          return h > 0 ? `Expires in ${h}h` : `Expires in ${m}m`;
                        })()
                        : null;
                      const isExpired = expiry === "Expired";
                      const { label: statusLabel, className: statusClass } = skipperStatusBadge(displayStatus, isExpired);
                      const canMessage = ["pending", "confirmed", "active"].includes(booking.status ?? "");
                      const canCancelRow = statusToTab(booking) === "upcoming" && booking.status !== "cancelled" && booking.status !== "declined" && tab !== "ongoing" && expiry !== "Expired";

                      return (
                        <div key={booking.id} className="px-5 py-3.5">
                          <div className="flex items-center justify-between">
                            {/* Left: avatar + name + expiry under name */}
                            <div
                              className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => {
                                navigate(`/skipper/${booking.skipper_id ? (buraIds[booking.skipper_id] ?? booking.skipper_id) : ""}`, {
                                  state: {
                                    from: "bookings",
                                    bookingStatus: displayStatus,
                                  },
                                });
                              }}
                            >
                              <Avatar className="h-9 w-9">
                                {booking.skipper_id && (MOCK_SKIPPER_BY_ID[booking.skipper_id]?.avatar || photoUrls[booking.skipper_id]) && (
                                  <AvatarImage src={MOCK_SKIPPER_BY_ID[booking.skipper_id]?.avatar ?? photoUrls[booking.skipper_id]} alt={skipperName} />
                                )}
                                <AvatarFallback className="text-xs">{skipperInitials}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium leading-tight">{skipperName}</p>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <p className="text-xs text-muted-foreground">Skipper</p>
                                  {expiry && booking.status === "pending" && (
                                    <span className="inline-flex items-center gap-1 text-xs text-amber-500 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-full">
                                      <Clock className="h-3 w-3" />
                                      {expiry}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Right: status badge + actions on same row */}
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-medium px-3 py-1 rounded-full ${expiry === "Expired" && booking.status === "pending" ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" : statusClass}`}>
                                ● {expiry === "Expired" && booking.status === "pending" ? "Expired" : statusLabel}
                              </span>
                              {canMessage && !readOnly && (
                                <Button size="sm" variant="outline" className="rounded-xl text-xs h-8"
                                  onClick={() => openMessageDialog(booking.skipper_id)}>
                                  <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
                                  Message
                                </Button>
                              )}
                              {isPast(booking) && (
                                reviewsByBookingId[booking.id] ? (
                                  <Button size="sm" variant="outline" className="rounded-xl text-xs h-8 border-yellow-400/50 text-yellow-600"
                                    onClick={() => { const r = reviewsByBookingId[booking.id]; setViewReviewData(r); setViewReviewOpen(true); getUserName(r.charter_id).then(n => setReviewerName(n || "")); }}>
                                    <Star className="h-3.5 w-3.5 mr-1.5 fill-yellow-400 text-yellow-400" />
                                    View Review
                                  </Button>
                                ) : (
                                  !readOnly && <Button size="sm" className="rounded-xl text-xs h-8 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold"
                                    onClick={() => openReviewDialog(booking)}>
                                    <Star className="h-3.5 w-3.5 mr-1.5" />
                                    Leave a Review
                                  </Button>
                                )
                              )}
                              {canCancelRow && !readOnly && (
                                <Button size="sm" variant="outline"
                                  className="rounded-xl text-xs h-8 text-red-500 border-red-200 hover:bg-red-50 hover:border-red-300"
                                  onClick={() => setConfirmCancel({ type: "request", id: booking.id! })}>
                                  <XCircle className="h-3.5 w-3.5 mr-1.5" />
                                  Cancel Request
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>

                      );
                    })}
                  </div>

                  {/* Card footer — trip-level actions */}
                  <div className="px-5 py-3 border-t bg-muted/20 flex items-center justify-end gap-2">
                    {(() => {
                      const triggerBooking = group.skippers.find((b) => {
                        if (b.status === "declined" || b.status === "cancelled") return true;
                        if (b.status !== "pending" || !b.expiry_date) return false;
                        const diff = new Date(b.expiry_date).getTime() - Date.now();
                        return diff <= 8 * 3600_000;
                      });
                      return triggerBooking && !readOnly ? (
                        <Button size="sm" variant="outline"
                          className="rounded-xl text-xs h-8 border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300"
                          onClick={() => handleBookOtherSkippers(triggerBooking)}>
                          Find a Skipper Now
                        </Button>
                      ) : null;
                    })()}
                    <Button variant="outline" size="sm" className="rounded-xl text-xs h-8"
                      onClick={() => openDetails(group.representative)}>
                      <Eye className="h-3.5 w-3.5 mr-1.5" />
                      View Details
                    </Button>
                    {group.skippers.some((b) => statusToTab(b) === "upcoming" && b.status !== "cancelled" && b.status !== "declined") && tab !== "ongoing" && !readOnly && (
                      <Button size="sm" variant="outline"
                        className="rounded-xl text-xs h-8 text-red-500 border-red-200 hover:bg-red-50 hover:border-red-300"
                        onClick={() => setConfirmCancel({ type: "trip", tripGroup: group.skippers })}>
                        <XCircle className="h-3.5 w-3.5 mr-1.5" />
                        Cancel Trip
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center rounded-2xl border bg-muted/20">
            <p className="text-muted-foreground text-sm">No {TAB_LABELS[tab].toLowerCase()} bookings</p>
          </div>
        )
      ) : (
        filteredBookings.length > 0 ? (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const counterpartyId = isCharter ? booking.skipper_id : booking.charter_id;
              const counterpartyName = resolveName(counterpartyId);
              const initials = counterpartyName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
              const locationText = booking.starting_marina ?? "—";
              const displayStatus = booking.status === "confirmed" && isPast(booking) ? "completed" : booking.status;
              const isExpired = booking.status === "pending" && booking.expiry_date && new Date(booking.expiry_date).getTime() < Date.now();
              const safeDisplayStatus = isExpired ? "expired" : displayStatus;
              const { label: statusLabel, className: statusClass } = skipperStatusBadge(safeDisplayStatus, !!isExpired);
              const canCancel = ["pending", "confirmed", "active"].includes(booking.status ?? "");
              const canMessage = ["pending", "confirmed", "active"].includes(booking.status ?? "");

              return (
                <div key={booking.id} className="rounded-2xl border bg-card overflow-hidden shadow-sm">
                  {/* Card Header */}
                  <div className="px-5 pt-5 pb-4 border-b">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <span className="text-sm font-semibold text-primary">
                            {(booking.vessel_name ?? "??").split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-base leading-tight">{booking.vessel_name ?? "Unnamed Vessel"}</h3>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
                            <MapPin className="h-3 w-3" />
                            <span>{locationText}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap justify-end">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted text-xs text-muted-foreground">
                          <CalendarDays className="h-3 w-3" />
                          {formatDateRange(booking.start_date, booking.end_date)}
                        </span>
                        {booking.guests && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted text-xs text-muted-foreground">
                            <Users className="h-3 w-3" />
                            {booking.guests} guests{booking.budget != null ? ` · €${booking.budget.toLocaleString()}` : ""}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Charter Row */}
                  <div className="px-5 py-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          {counterpartyId && photoUrls[counterpartyId] && (
                            <AvatarImage src={photoUrls[counterpartyId]} alt={counterpartyName} />
                          )}
                          <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium leading-tight">{counterpartyName}</p>
                          <p className="text-xs text-muted-foreground">Charter</p>
                        </div>
                      </div>
                      <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusClass}`}>
                        ● {statusLabel}
                      </span>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="px-5 py-3 border-t bg-muted/20 flex items-center justify-end gap-2">
                    {displayStatus === "completed" && reviewsByBookingId[booking.id] && (
                      <Button size="sm" variant="outline" className="rounded-xl text-xs h-8 border-yellow-400/50 text-yellow-600"
                        onClick={() => { const r = reviewsByBookingId[booking.id]; setViewReviewData(r); setViewReviewOpen(true); getUserName(r.charter_id).then(n => setReviewerName(n || "")); }}>
                        <Star className="h-3.5 w-3.5 mr-1.5 fill-yellow-400 text-yellow-400" />
                        View Review
                      </Button>
                    )}
                    <Button variant="outline" size="sm" className="rounded-xl text-xs h-8" onClick={() => openDetails(booking)}>
                      <Eye className="h-3.5 w-3.5 mr-1.5" />
                      View Details
                    </Button>
                    {statusToTab(booking) === "upcoming" && booking.status !== "pending" && booking.status !== "cancelled" && tab !== "ongoing" && !readOnly && (
                      <Button size="sm" variant="outline"
                        className="rounded-xl text-xs h-8 text-red-500 border-red-200 hover:bg-red-50 hover:border-red-300"
                        onClick={() => setConfirmCancel({ type: "request", id: booking.id })}>
                        <XCircle className="h-3.5 w-3.5 mr-1.5" />
                        Cancel Trip
                      </Button>
                    )}
                    {booking.status === "pending" && !readOnly && (
                      <>
                        <Button size="sm" className="rounded-xl text-xs h-8 bg-green-500 hover:bg-green-600 text-white"
                          onClick={async () => {
                            try {
                              await updateBookingStatus(booking.id, "confirmed");
                              setBookings((prev) => prev.map((b) => b.id === booking.id ? { ...b, status: "confirmed" } : b));
                              toast({ title: "Booking accepted" });
                            } catch {
                              toast({ title: "Failed to accept", variant: "destructive" });
                            }
                          }}>
                          Accept
                        </Button>
                        <Button size="sm" variant="outline"
                          className="rounded-xl text-xs h-8 text-red-500 border-red-200 hover:bg-red-50 hover:border-red-300"
                          onClick={() => handleCancel(booking.id)}>
                          Decline
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center rounded-2xl border bg-muted/20">
            <p className="text-muted-foreground text-sm">No {TAB_LABELS[tab].toLowerCase()} bookings</p>
          </div>
        )
      )}

      {/* Booking Details Dialog */}
      <BookingDetailsDialog
        open={open}
        onOpenChange={setOpen}
        booking={selected}
        onClose={() => setOpen(false)}
        isCharter={isCharter}
      />

      {/* Confirm Cancel Dialog */}
      <Dialog open={!!confirmCancel} onOpenChange={() => setConfirmCancel(null)}>
        <DialogContent className="sm:max-w-[400px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {confirmCancel?.type === "trip" ? "Cancel Trip" : "Cancel Request"}
            </DialogTitle>
            <DialogDescription>
              {confirmCancel?.type === "trip"
                ? "Are you sure you want to cancel this trip? All skipper requests will be cancelled."
                : "Are you sure you want to cancel this request?"}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setConfirmCancel(null)}>
              Go Back
            </Button>
            <Button
              size="sm"
              className="rounded-xl bg-red-500 hover:bg-red-600 text-white"
              onClick={async () => {
                if (confirmCancel?.type === "trip" && confirmCancel.tripGroup) {
                  await Promise.all(
                    confirmCancel.tripGroup
                      .filter((b) => ["pending", "confirmed", "active"].includes(b.status ?? ""))
                      .map((b) => handleCancel(b.id))
                  );
                } else if (confirmCancel?.type === "request" && confirmCancel.id) {
                  await handleCancel(confirmCancel.id);
                }
                setConfirmCancel(null);
              }}
            >
              {confirmCancel?.type === "trip" ? "Cancel Trip" : "Cancel Request"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Send Message Dialog */}
      <Dialog open={messageOpen} onOpenChange={setMessageOpen}>
        <DialogContent className="sm:max-w-[480px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <MessageSquare className="h-5 w-5" />
              Send Message
            </DialogTitle>
            <DialogDescription>To {messageRecipient?.name ?? "—"}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="Type your message…"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              rows={4}
              className="rounded-xl resize-none"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMessageOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={!messageText.trim()}
                onClick={handleSendMessage}
                className="rounded-xl"
              >
                <Send className="mr-1.5 h-3.5 w-3.5" />
                Send
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={viewReviewOpen} onOpenChange={setViewReviewOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Star className="h-5 w-5 text-yellow-400" />
              {adminViewUserId && reviewerName ? `${reviewerName}'s Review` : "Your Review"}
            </DialogTitle>
          </DialogHeader>
          {viewReviewData && (
            <div className="space-y-4">
              <div className="flex gap-1">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} className={`h-6 w-6 ${s <= viewReviewData.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                ))}
              </div>
              {viewReviewData.review && (
                <p className="text-sm text-muted-foreground italic">"{viewReviewData.review}"</p>
              )}
              <p className="text-xs text-muted-foreground">
                Submitted {new Date(viewReviewData.created_at).toLocaleDateString('en-GB')}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="sm:max-w-[480px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Star className="h-5 w-5 text-yellow-400" />
              Leave a Review
            </DialogTitle>
            <DialogDescription>
              {reviewBooking
                ? `Share your experience on ${reviewBooking.vessel_name ?? "this vessel"}`
                : "Share your experience"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            <div>
              <p className="text-sm font-medium mb-2">Your rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setReviewHover(star)}
                    onMouseLeave={() => setReviewHover(0)}
                    onClick={() => setReviewRating(star)}
                    className="p-0.5 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-7 w-7 transition-colors ${star <= (reviewHover || reviewRating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground"
                        }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Your review</p>
              <Textarea
                placeholder="How was your experience with the crew member/s? Tell us more..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={4}
                className="rounded-xl resize-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setReviewOpen(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={!reviewRating || !reviewText.trim()}
                onClick={handleSubmitReview}
                className="rounded-xl bg-yellow-400 hover:bg-yellow-500 text-black font-semibold"
              >
                <Star className="mr-1.5 h-3.5 w-3.5" />
                Submit Review
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BookingsList;
