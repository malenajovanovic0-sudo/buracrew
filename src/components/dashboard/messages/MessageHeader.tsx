import { useEffect, useMemo, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { AlertCircle } from "lucide-react";
import { MessageProps } from "./types";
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

/** Resolve a mock UUID → display name (dev only). */
const MOCK_NAMES: Record<string, string> = {
  [ADMIN_ID]: "Admin",
  [CHARTER_ID]: CHARTER_NAME,
  [CAPTAIN_X_ID]: CAPTAIN_X_NAME,
  [CAPTAIN_Y_ID]: CAPTAIN_Y_NAME,
};

interface MessageHeaderProps {
  contact: MessageProps | null;
  isAdminMessage: boolean;
  otherUserName?: string;
  otherUserId?: string | null;
}

const MessageHeader = ({ contact, isAdminMessage, otherUserId, otherUserName }: MessageHeaderProps) => {
  const [displayName, setDisplayName] = useState<string>(otherUserName ?? "");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (otherUserName && otherUserName.trim()) {
        if (alive) setDisplayName(otherUserName.trim());
        return;
      }
      if (!otherUserId) {
        if (alive) setDisplayName("Unknown user");
        return;
      }

      // In dev mode, resolve from mock names first
      if (import.meta.env.DEV) {
        const mockName = MOCK_NAMES[otherUserId];
        if (mockName) {
          if (alive) setDisplayName(mockName);
          return;
        }
      }

      const name = await getUserName(otherUserId);
      if (!alive) return;
      setDisplayName(name?.trim() || "Unknown user");
    })();
    return () => { alive = false; };
  }, [otherUserId, otherUserName]);

  useEffect(() => {
    if (isAdminMessage || !otherUserId) return;
    getProfilePhotoUrl(otherUserId).then(url => setPhotoUrl(url));
  }, [otherUserId, isAdminMessage]);

  function initialsFromName(name: string) {
    const n = (name || "").trim();
    if (!n) return "??";
    const parts = n.split(/\s+/);
    const first = parts[0]?.[0] || "";
    const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (first + last).toUpperCase();
  }
  const initials = useMemo(
    () => (isAdminMessage ? "A" : initialsFromName(displayName)),
    [isAdminMessage, displayName]
  );


  if (!contact) return null;

  return (
    <div className="p-4 border-b bg-white sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10">
          {photoUrl && !isAdminMessage && <AvatarImage src={photoUrl} />}
          <AvatarFallback
            className={isAdminMessage ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"}
          >
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-medium text-gray-900 flex items-center gap-2">
            {displayName || "Loading…"}
            {contact.phone_number && (
              <a
                href={`https://wa.me/${contact.phone_number.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Chat on WhatsApp"
                className="ml-1 text-green-500 hover:text-green-600"
              >
                {/* WhatsApp icon */}
                <svg className="inline h-5 w-5" viewBox="0 0 32 32" fill="currentColor">
                  <path d="M16 3C9.373 3 4 8.373 4 15c0 2.547.83 4.91 2.24 6.87L4.06 28.06a1 1 0 0 0 1.13 1.13l6.19-2.18A12.93 12.93 0 0 0 16 27c6.627 0 12-5.373 12-12S22.627 3 16 3zm0 22c-1.8 0-3.53-.47-5.04-1.36l-.36-.2-3.68 1.3 1.3-3.68-.2-.36A9.96 9.96 0 0 1 6 15c0-5.514 4.486-10 10-10s10 4.486 10 10-4.486 10-10 10zm5.47-7.13c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.41-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.5-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.23 5.12 4.4.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.77-.72 2.02-1.41.25-.69.25-1.28.18-1.41-.07-.13-.27-.2-.57-.34z" />
                </svg>
              </a>
            )}
          </h3>
          {isAdminMessage && (
            <Badge variant="outline" className="text-xs mt-1 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" /> Admin Announcement
            </Badge>
          )}
        </div>
      </div>
    </div >
  );
};

export default MessageHeader;