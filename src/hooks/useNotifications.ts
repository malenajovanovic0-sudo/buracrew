import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useBookings, type Booking } from "@/hooks/useBookings";
import { formatDistanceToNow } from "date-fns";

export interface AppNotification {
  id: string;
  type: "message" | "booking";
  title: string;
  description: string;
  time: string;
  timestamp: Date;
  read: boolean;
}

const NOTIFICATION_LIMIT = 15;

function messageToNotification(
  msg: any,
  userId: string
): AppNotification {
  const isRead = msg.sentByMe || Boolean(msg.read?.[userId]);
  return {
    id: `msg-${msg.id}`,
    type: "message",
    title: `Message from ${msg.from_user_name}`,
    description:
      msg.message.length > 80
        ? msg.message.slice(0, 80) + "..."
        : msg.message,
    time: formatDistanceToNow(msg.sent_at, { addSuffix: true }),
    timestamp: msg.sent_at instanceof Date ? msg.sent_at : new Date(msg.sent_at),
    read: isRead,
  };
}

function bookingToNotification(
  booking: Booking,
  userId: string
): AppNotification {
  const isSkipper = booking.skipper_id === userId;
  const otherParty = isSkipper ? booking.charter_name : booking.skipper_name;
  const statusLabel = booking.status ?? "pending";
  const isRead = statusLabel !== "pending";

  return {
    id: `booking-${booking.id}`,
    type: "booking",
    title: `Booking ${statusLabel}`,
    description: `${otherParty ?? "Someone"}${booking.vessel_name ? ` – ${booking.vessel_name}` : ""}`,
    time: formatDistanceToNow(new Date(booking.created_at!), { addSuffix: true }),
    timestamp: new Date(booking.created_at!),
    read: isRead,
  };
}

export function useNotifications() {
  const { user, fetchMessagesFlat } = useAuth();
  const { bookings } = useBookings();

  return useQuery<AppNotification[]>({
    queryKey: ["notifications", user?.id, bookings.length],
    queryFn: async () => {
      if (!user?.id) return [];

      const messages = await fetchMessagesFlat();
      const incomingMessages = messages.filter((m: any) => !m.sentByMe);

      const msgNotifications = incomingMessages.map((m: any) =>
        messageToNotification(m, user.id)
      );
      const bookingNotifications = bookings
        .filter((b) => b.created_at)
        .map((b) => bookingToNotification(b, user.id));

      return [...msgNotifications, ...bookingNotifications]
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
        .slice(0, NOTIFICATION_LIMIT);
    },
    enabled: !!user?.id,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    refetchInterval: 60_000,
  });
}
