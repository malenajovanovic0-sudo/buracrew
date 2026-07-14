import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { Pin } from "lucide-react";
import { MessageProps } from "./types";
import { useAuth } from "@/contexts/AuthContext";
import { getUserName, getProfilePhotoUrl } from "@/integrations/supabase/util/skipper";
import {
  ADMIN_ID,
  CHARTER_ID,
  CAPTAIN_X_ID,
  CAPTAIN_Y_ID,
  CHARTER_NAME,
  CAPTAIN_X_NAME,
  CAPTAIN_Y_NAME,
} from "./mockData";
import { useEffect, useMemo, useState } from "react";

/** Resolve a mock UUID → display name (dev only). */
const MOCK_NAMES: Record<string, string> = {
  [ADMIN_ID]: "Admin",
  [CHARTER_ID]: CHARTER_NAME,
  [CAPTAIN_X_ID]: CAPTAIN_X_NAME,
  [CAPTAIN_Y_ID]: CAPTAIN_Y_NAME,
};

interface MessageItemProps {
  message: MessageProps;
  isActive: boolean;
  onClick: () => void;
}
function initialsFromName(name: string) {
  const n = (name || "").trim();
  if (!n) return "??";
  const parts = n.split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}
const MessageItem = ({ message, isActive, onClick }: MessageItemProps) => {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState<string>("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const otherUserId = message.sentByMe ? message.to_user_id : message.from_user_id;
  useEffect(() => {
    let alive = true;

    // 1) Set a name immediately (no async)
    if (message.isAdminMessage) {
      setDisplayName("Admin");
      return;
    }

    // Try the explicit field, then mock lookup, then fall back
    const immediate =
      message.sentByMe
        ? (message.to_user_name || MOCK_NAMES[otherUserId] || "")
        : (message.from_user_name || MOCK_NAMES[otherUserId] || "");

    setDisplayName(immediate.trim() || "Loading…");

    // Fetch real name as fallback if not already resolved
    if (!immediate.trim()) {
      (async () => {
        if (!otherUserId) return;
        const name = await getUserName(otherUserId);
        if (!alive) return;
        const cleaned = (name || "").trim();
        if (cleaned) setDisplayName(cleaned);
      })();
    }

    return () => {
      alive = false;
    };
  }, [otherUserId, message.isAdminMessage, message.from_user_name, (message as any).to_user_name, message.sentByMe]);

  const initials = useMemo(
    () => (message.isAdminMessage ? "A" : initialsFromName(displayName)),
    [message.isAdminMessage, displayName]
  );

  useEffect(() => {
    if (message.isAdminMessage || !otherUserId) return;
    getProfilePhotoUrl(otherUserId).then(url => setPhotoUrl(url));
  }, [otherUserId, message.isAdminMessage]);
  // Function to truncate long messages for the preview
  const truncateMessage = (text: string, maxLength = 60) => {
    return text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;
  };

  // Format the time ago text
  const timeAgo = formatDistanceToNow(message.sent_at, { addSuffix: true });

  // Only show unread for messages received by me
  const isUnread =
    !message.sentByMe &&
    !!user?.id &&
    message.read?.[user.id] === false;

  // console.log("messageItem", message);
  return (
    <div
      className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${isActive ? "bg-gray-100" : ""
        } ${isUnread ? "border-l-4 border-l-blue-500" : ""}`}
      onClick={onClick}
    >
      <div className="flex gap-3">
        <Avatar className="h-10 w-10 flex-shrink-0">
          {photoUrl && !message.isAdminMessage && <AvatarImage src={photoUrl} />}
          <AvatarFallback
            className={`${message.isAdminMessage ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"}`}
          >
            {message.isAdminMessage ? "A" : initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 flex-wrap max-w-[80%]">
              <span className="font-medium text-sm truncate max-w-[120px]">
                {displayName || "Loading…"}
              </span>
              {message.pinned && (
                <Pin className="h-3 w-3 text-muted-foreground" />
              )}
              {message.isAdminMessage && (
                <Badge
                  variant="outline"
                  className="bg-orange-50 text-orange-800 text-[10px] py-0 px-1.5"
                >
                  ADMIN
                </Badge>
              )}
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {timeAgo}
            </span>
          </div>

          <p
            className={`text-sm ${isUnread ? "font-medium text-gray-900" : "text-muted-foreground"} line-clamp-2`}
          >
            {truncateMessage(message.message)}
          </p>

          <div className="flex justify-end mt-1">
            {isUnread && (
              <Badge className="bg-blue-500 text-white text-[10px] py-0 px-2">
                New
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
