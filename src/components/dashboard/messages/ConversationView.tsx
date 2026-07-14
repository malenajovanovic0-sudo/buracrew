import React, { useEffect, useLayoutEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import MessageBubble from "./MessageBubble";
import MessageHeader from "./MessageHeader";
import MessageInput from "./MessageInput";
import { ConversationMessageProps, MessageProps } from "./types";
import { getUserName, batchGetProfilePhotoUrls, getProfilePhotoUrl } from "@/integrations/supabase/util/skipper";
import { useAuth } from "@/contexts/AuthContext";

interface ConversationViewProps {
  activeConversation: string | null;
  activeContact: MessageProps | null;
  conversationMessages: ConversationMessageProps[];
  newMessage: string;
  setNewMessage: (message: string) => void;
  handleSendMessage: () => void;
  isAdminMessage: boolean;
  readOnly?: boolean;
  viewAsUserId?: string; // admin: the user whose perspective we're viewing
}
function initialsFromName(name: string) {
  const n = (name || "").trim();
  if (!n) return "??";
  const parts = n.split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}
const ConversationView = ({
  activeConversation,
  activeContact,
  conversationMessages,
  newMessage,
  setNewMessage,
  handleSendMessage,
  isAdminMessage,
  readOnly = false,
  viewAsUserId,
}: ConversationViewProps) => {
  const { user } = useAuth();
  const [nameMap, setNameMap] = React.useState<Record<string, string>>({});
  const [photoMap, setPhotoMap] = React.useState<Record<string, string>>({});
  const [myPhotoUrl, setMyPhotoUrl] = React.useState<string | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [stickToBottom, setStickToBottom] = React.useState(true);
  const prevCountRef = React.useRef<number>(conversationMessages.length);

  useEffect(() => {
    // goes to the bottom only when the conversation changes
    setStickToBottom(true);
  }, [activeConversation]);

  const onScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const threshold = 20;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
    setStickToBottom(atBottom);
  };

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const prevCount = prevCountRef.current;
    const nextCount = conversationMessages.length;
    if (stickToBottom && nextCount > prevCount) {
      el.scrollTop = el.scrollHeight;
    }

    prevCountRef.current = nextCount;
  }, [conversationMessages.length, stickToBottom]);

  React.useEffect(() => {
    (async () => {
      const ids = Array.from(
        new Set(conversationMessages.map(m => m.from_user_id).filter(Boolean) as string[])
      );
      const missing = ids.filter(id => !nameMap[id]);
      if (missing.length === 0) return;

      const entries = await Promise.all(
        missing.map(async (id) => [id, (await getUserName(id)) || ""] as const)
      );
      setNameMap(prev => ({ ...prev, ...Object.fromEntries(entries) }));
    })();
  }, [conversationMessages]);

  React.useEffect(() => {
    (async () => {
      const ids = Array.from(
        new Set(conversationMessages.map(m => m.from_user_id).filter(Boolean) as string[])
      );
      const missing = ids.filter(id => !photoMap[id]);
      if (missing.length === 0) return;
      const urls = await batchGetProfilePhotoUrls(missing);
      setPhotoMap(prev => ({ ...prev, ...urls }));
    })();
  }, [conversationMessages]);

  React.useEffect(() => {
    const id = viewAsUserId ?? user?.id;
    if (!id) return;
    getProfilePhotoUrl(id).then(url => { if (url) setMyPhotoUrl(url); });
  }, [viewAsUserId, user?.id]);

  // Helper to get a unique sender key
  const getSenderKey = (msg: any) => `${msg.sentByMe}-${msg.from_user_name}`;

  // Group messages by sender
  const groups = [...conversationMessages]
    .sort(
      (a, b) => new Date(a.sent_at).getTime() - new Date(b.sent_at).getTime()
    )
    .reduce((acc, msg, index, array) => {
      if (index === 0 || getSenderKey(msg) !== getSenderKey(array[index - 1])) {
        acc.push({
          sender: msg.sentByMe ? "You" : msg.from_user_name,
          messages: [msg],
          sentByMe: msg.sentByMe,
        });
      } else {
        acc[acc.length - 1].messages.push(msg);
      }
      return acc;
    }, []);

  useEffect(() => {
    (async () => {
      if (!activeConversation) return;
      if (nameMap[activeConversation]) return;
      const n = await getUserName(activeConversation);
      if (n) {
        setNameMap(prev => ({ ...prev, [activeConversation]: n }));
      }
    })();
  }, [activeConversation, nameMap]);


  return (
    <>
      <MessageHeader
        contact={activeContact}
        isAdminMessage={isAdminMessage}
        otherUserId={isAdminMessage ? null : activeConversation}
        otherUserName={
          isAdminMessage
            ? "Admin"
            : (() => {
              const latestIncoming = [...conversationMessages]
                .slice()
                .reverse()
                .find(m => !m.sentByMe);

              if (latestIncoming?.from_user_name) return latestIncoming.from_user_name;

              const latest = conversationMessages?.[conversationMessages.length - 1];
              if (!latest) return "";

              return (latest as any).to_user_name || "";
            })()
        }
      />

      <div
        id="messages-container"
        ref={containerRef}
        onScroll={onScroll}
        className="flex-1 p-6 overflow-y-auto bg-gray-50/50"
      >
        <div className="space-y-2">
          {groups.map((group, groupIndex) => (
            <div
              key={groupIndex}
              className={`flex items-start gap-2 ${group.sentByMe ? "justify-end" : "justify-start"}`}
            >
              {!group.sentByMe && (
                <Avatar className="h-8 w-8 mt-1">
                  {!isAdminMessage && photoMap[group.messages[0].from_user_id] && (
                    <AvatarImage src={photoMap[group.messages[0].from_user_id]} />
                  )}
                  <AvatarFallback
                    className={`${isAdminMessage ? "bg-orange-100 text-orange-800" : "bg-ocean-100 text-ocean-800"}`}
                  >
                    {isAdminMessage
                      ? "A"
                      : initialsFromName(
                        nameMap[group.messages[0].from_user_id] || group.sender
                      )}
                  </AvatarFallback>
                </Avatar>
              )}
              <div className="flex flex-col">
                {group.messages.map((msg, msgIndex) => (
                  <MessageBubble
                    key={msgIndex}
                    message={msg}
                    isAdminMessage={isAdminMessage}
                    isGrouped={msgIndex > 0}
                    groupPosition={
                      msgIndex === 0
                        ? "first"
                        : msgIndex === group.messages.length - 1
                          ? "last"
                          : "middle"
                    }
                    otherUserId={activeConversation}
                  />
                ))}
              </div>
              {group.sentByMe && (
                <Avatar className="h-8 w-8 mt-1">
                  {myPhotoUrl && <AvatarImage src={myPhotoUrl} />}
                  <AvatarFallback className="bg-ocean-700 text-white">
                    You
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
        </div>
      </div>

      {readOnly ? null : !isAdminMessage ? (
        <MessageInput
          message={newMessage}
          onChange={setNewMessage}
          onSend={handleSendMessage}
        />
      ) : (
        <div className="p-4 border-t bg-gray-50">
          <div className="text-center text-muted-foreground text-sm">
            This is an admin announcement. Replies are not allowed.
          </div>
          <div className="text-center text-muted-foreground text-xs mt-2">
            If you need to get in urgent contact with the BuraCrew team, please call/text{" "}
            <a
              href="https://wa.me/447562265755"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ocean-700 hover:text-ocean-800 font-medium underline"
            >
              +44 7562 265755
            </a>{" "}
            for 24/7 support.
          </div>
        </div>
      )}
    </>
  );
};

export default ConversationView;
