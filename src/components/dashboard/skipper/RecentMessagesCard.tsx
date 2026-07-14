import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { MessageProps } from "../messages/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useState } from "react";
import { getProfilePhotoUrl } from "@/integrations/supabase/util/skipper";
import { useAuth } from "@/contexts/AuthContext";

interface RecentMessagesCardProps {
  messages: MessageProps[];
  isLoading?: boolean;
}

const RecentMessagesCard = ({
  messages,
  isLoading = false,
}: RecentMessagesCardProps) => {
  const { user } = useAuth();
  const meId = user?.id ?? null;

  // incoming message sent by someone else to me
  const isIncoming = (m: MessageProps) =>
    !!meId && m.from_user_id !== meId;

  // new message and i havent read it yet
  const isNew = (m: MessageProps) =>
    isIncoming(m) && (!m.read || m.read[meId] !== true);

  // count of unread messages
  const derivedUnread = meId ? messages.filter(isNew).length : 0;

  // State to store profile photo URLs
  const [profilePhotos, setProfilePhotos] = useState<
    Record<string, string | null>
  >({});

  // Fetch profile photos for message senders
  useEffect(() => {
    const fetchProfilePhotos = async () => {
      const uniqueUserIds = [
        ...new Set(messages.map((msg) => msg.from_user_id)),
      ];

      const photoPromises = uniqueUserIds.map(async (userId) => {
        const photoUrl = await getProfilePhotoUrl(userId);
        return { userId, photoUrl };
      });

      const results = await Promise.all(photoPromises);
      const photoMap: Record<string, string | null> = {};

      results.forEach(({ userId, photoUrl }) => {
        photoMap[userId] = photoUrl;
      });

      setProfilePhotos(photoMap);
    };

    if (messages.length > 0) {
      fetchProfilePhotos();
    }
  }, [messages]);
  if (isLoading) {
    return (
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Recent Messages</CardTitle>
          <CardDescription>Your latest communications</CardDescription>
        </CardHeader>
        <CardContent>
          {[1, 2].map((i) => (
            <div key={i} className="mb-4 last:mb-0">
              <div className="flex items-start gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-3">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Recent Messages</CardTitle>
          {derivedUnread > 0 && (
            <Badge className="bg-blue-500 text-white">{derivedUnread} new</Badge>
          )}
        </div>
        <CardDescription>Your latest communications</CardDescription>
      </CardHeader>
      <CardContent>
        {messages.map((message) => (
          <div key={message.id} className="mb-4 last:mb-0">
            <div className="flex items-start gap-3">
              <Avatar className="h-9 w-9">
                <AvatarImage
                  src={profilePhotos[message.from_user_id] || undefined}
                  alt={message.from_user_name}
                />
                <AvatarFallback>
                  {message.from_user_name?.substring(0, 2).toUpperCase() ||
                    "??"}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{message.from_user_name}</p>
                  {isNew(message) && (
                    <Badge className="bg-blue-500 text-white rounded-full">New</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {message.message}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(
                    message.sent_at instanceof Date ? message.sent_at : new Date(message.sent_at as any),
                    { addSuffix: true }
                  )}
                </p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default RecentMessagesCard;
