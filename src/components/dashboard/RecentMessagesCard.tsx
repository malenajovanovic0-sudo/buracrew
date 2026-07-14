import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useMessages } from "@/hooks/useMessages";
import { getUserName, batchGetProfilePhotoUrls } from "@/integrations/supabase/util/skipper";
import { MOCK_USER_NAMES } from "@/components/dashboard/mockDemoBookings";
import { useEffect, useMemo, useState } from "react";

function initialsFromName(name: string) {
  const n = (name || "").trim();
  if (!n) return "??";

  const parts = n.split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";

  return (first + last).toUpperCase();
}

const RecentMessagesCard = () => {
  const { user } = useAuth();
  const { data: messagesMap } = useMessages(true);
  const [names, setNames] = useState<Record<string, string>>({});
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});

  const recentMessages = useMemo(() => {
    if (!messagesMap) return [];

    const latest: {
      id: string;
      fromUserId: string;
      message: string;
      date: Date;
      isUnread: boolean;
    }[] = [];

    messagesMap.forEach((msgs) => {
      const received = msgs.filter((m) => !m.sentByMe);
      if (received.length === 0) return;

      const newest = received.reduce((a, b) =>
        new Date(a.sent_at) > new Date(b.sent_at) ? a : b
      );

      const isUnread =
        !!user?.id &&
        newest.read != null &&
        newest.read[user.id] === false;

      latest.push({
        id: newest.id,
        fromUserId: newest.from_user_id,
        message: newest.message,
        date: new Date(newest.sent_at),
        isUnread,
      });
    });

    return latest.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [messagesMap, user?.id]);

  useEffect(() => {
    let alive = true;

    const fetchNames = async () => {
      const ids = [...new Set(recentMessages.map((m) => m.fromUserId).filter(Boolean))];

      if (ids.length === 0) return;

      const resolved: Record<string, string> = {};

      await Promise.all(
        ids.map(async (id) => {
          if (MOCK_USER_NAMES[id]) {
            resolved[id] = MOCK_USER_NAMES[id];
            return;
          }
          const name = await getUserName(id);
          resolved[id] = (name || "").trim() || "Unknown";
        })
      );

      if (!alive) return;

      setNames((prev) => ({ ...prev, ...resolved }));

      const photos = await batchGetProfilePhotoUrls(ids);
      if (alive) setPhotoUrls((prev) => ({ ...prev, ...photos }));
    };

    fetchNames();

    return () => {
      alive = false;
    };
  }, [recentMessages]);


  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Messages</CardTitle>
        <CardDescription>Your latest communications</CardDescription>
      </CardHeader>
      <CardContent>
        {recentMessages.length === 0 && (
          <p className="text-sm text-muted-foreground">No messages yet.</p>
        )}

        {recentMessages.map((message) => {
          const displayName = names[message.fromUserId] ?? "Loading…";
          const initials = initialsFromName(displayName);

          return (
            <div key={message.id} className="mb-4 last:mb-0">
              <div className="flex items-start gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={photoUrls[message.fromUserId]} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>

                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{displayName}</p>
                    {message.isUnread && (
                      <Badge className="bg-blue-500">New</Badge>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-1">
                    {message.message}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {message.date.toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default RecentMessagesCard;