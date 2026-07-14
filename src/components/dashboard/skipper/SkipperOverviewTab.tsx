import EditProfileCard from "@/components/profile-setup/editProfileCard";
import { useAuth } from "@/contexts/AuthContext";
import { useLogbook } from "@/contexts/LogbookContext";
import { useMessages } from "@/hooks/useMessages";
import { supabase } from "@/integrations/supabase/client";
import { calculateProfileCompletion } from "@/pages/profile/ProfilePage";
import { useEffect, useState } from "react";
import { MessageProps } from "../messages/types";
import WeatherDisplay from "../weather/WeatherDisplay";
import OverviewStats from "./OverviewStats";
import ProfileCompletionCard from "./ProfileCompletionCard";
import RecentMessagesCard from "./RecentMessagesCard";
import UpcomingBookingsCard from "./UpcomingBookingsCard";

const SkipperOverviewTab = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBookings, setConfirmedBookings] = useState([]);
  const [showEditProfile, setShowEditProfile] = useState(false);

  const { trips } = useLogbook();

  const { data: messagesMap = new Map(), isLoading: isLoadingMessages } =
    useMessages();
  const [flattenedMessages, setFlattenedMessages] = useState<MessageProps[]>(
    []
  );
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    if (!user) {
      setError("Please log in to view your overview.");
      setIsLoading(false);
      return;
    }

    try {
      const bookingsFromTrips = trips.map((trip) => ({
        id: trip.booking_id || trip.id,
        charterName: trip.charterName || "Charter",
        startDate: trip.startDate.toISOString().split("T")[0],
        endDate: trip.endDate.toISOString().split("T")[0],
        status: "confirmed",
        amount: 0,
        location: trip.startingMarina || trip.location || "Unknown",
      }));

      setConfirmedBookings(bookingsFromTrips);
      setIsLoading(false);
    } catch (e) {
      console.error("Error processing trip data:", e);
      setError("Error processing trip data. Please try refreshing the page.");
      setIsLoading(false);
    }
  }, [user, trips]);

  // Process messages when messagesMap changes
  useEffect(() => {
    // Skip if messages are still loading or if we've already processed this messagesMap
    if (!messagesMap || messagesMap.size === 0 || isLoadingMessages) {
      setFlattenedMessages([]);
      setUnreadCount(0);
      return;
    }

    // Add a flag to prevent multiple fetches for the same data
    const messageMapSize = messagesMap.size;

    // Use a local variable to track if this effect is still current
    let isMounted = true;

    const fetchUserNames = async () => {
      // Collect all unique user IDs from messages
      const userIds = new Set<string>();
      messagesMap.forEach((conversation, userId) => {
        userIds.add(userId);
        conversation.forEach((message) => {
          userIds.add(message.from_user_id);
          if (message.to_user_id) userIds.add(message.to_user_id);
        });
      });

      // Use mock name lookup for known mock IDs, fetch from Supabase only for real IDs
      const mockNames: Record<string, string> = {
        "00000000-0000-0000-0000-000000000001": "Admin",
        "00000000-0000-0000-0000-000000000101": "BlueWave Charters",
        "00000000-0000-0000-0000-000000000201": "Captain X",
        "00000000-0000-0000-0000-000000000202": "Captain Y",
      };

      const userDataMap: Record<string, { name: string }> = {};

      const userIdArray = Array.from(userIds);
      for (const userId of userIdArray) {
        // Use mock name if available, skip Supabase call
        if (mockNames[userId]) {
          userDataMap[userId] = { name: mockNames[userId] };
          continue;
        }
        try {
          const { data } = await supabase
            .from("users")
            .select("name")
            .eq("id", userId)
            .single();

          if (data) {
            userDataMap[userId] = { name: data.name };
          }
        } catch (error) {
          console.error(`Error fetching user data for ${userId}:`, error);
        }
      }

      // Flatten all messages from all conversations
      const allMessages: MessageProps[] = [];
      let unreadMessages = 0;

      messagesMap.forEach((conversation, userId) => {
        conversation.forEach((message) => {
          // Get user name from our fetched data
          const fromUserName =
            userDataMap[message.from_user_id]?.name || message.from_user_name || "Unknown User";

          // Convert message format to match MessageProps
          const formattedMessage: MessageProps = {
            id: message.id,
            from_user_id: message.from_user_id,
            from_user_name: fromUserName,
            to_user_id: message.to_user_id || "",
            message: message.message,
            sent_at: message.sent_at,
            read: message.read,
            sentByMe: message.sentByMe,
          };

          allMessages.push(formattedMessage);

          // Count unread messages that were sent to the user (not by the user)
          if (!message.sentByMe && message.read && !message.read[user.id]) {
            unreadMessages++;
          }
        });
      });

      // Create a stable sort of messages by date (newest first)
      // Using slice() to create a copy before sorting to avoid mutating the original array
      const sortedMessages = [...allMessages].sort((a, b) => {
        // Ensure we're working with Date objects
        const dateA =
          a.sent_at instanceof Date ? a.sent_at : new Date(a.sent_at);
        const dateB =
          b.sent_at instanceof Date ? b.sent_at : new Date(b.sent_at);

        // Primary sort by timestamp (newest first)
        const timeDiff = dateB.getTime() - dateA.getTime();

        // If timestamps are identical (rare but possible), use message ID as secondary sort
        // This ensures a stable sort order even when timestamps are the same
        if (timeDiff === 0) {
          return a.id.localeCompare(b.id);
        }

        return timeDiff;
      });

      // Only update state if component is still mounted
      if (isMounted) {
        setFlattenedMessages(sortedMessages);
        setUnreadCount(unreadMessages);
      }
    };

    fetchUserNames();

    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, [messagesMap]);

  // Get the 2 most recent messages
  const recentMessages = flattenedMessages
    .filter((message) => message.from_user_id !== user.id)
    .slice(0, 2);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8">Loading overview data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8 text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <EditProfileCard
        isOpen={showEditProfile}
        onClose={() => {
          setShowEditProfile(false);
        }}
        completionPercentage={calculateProfileCompletion(user)}
      />
      <OverviewStats />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {user?.city ? (
          <div className="lg:col-span-4">
            <WeatherDisplay location={user?.city} />
          </div>
        ) : null}
        <div className="lg:col-span-3">
          <UpcomingBookingsCard bookings={confirmedBookings} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <RecentMessagesCard
          messages={recentMessages}
          isLoading={isLoadingMessages}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <ProfileCompletionCard onClickFunc={() => setShowEditProfile(true)} />
      </div>
    </div>
  );
};

export default SkipperOverviewTab;