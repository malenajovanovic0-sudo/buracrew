import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { MessageProps } from "./types";
import { useAuth } from "@/contexts/AuthContext";
import { buildMockMessagesGrouped } from "./mockGroupedMessages";
import { onCacheChange } from "./messageCache";
import { ADMIN_ID } from "./mockData";

export const useMessageList = (isCharter = false) => {
  const [activeConversation, setActiveConversation] = useState<string | null>(
    null
  );
  const [allMessages, setAllMessages] = useState<Map<string, MessageProps[]>>(
    new Map()
  );
  const location = useLocation();
  const { user, fetchAndTransformMessages, markConversationRead } = useAuth();
  const queryClient = useQueryClient();

  const DEMO_USER_IDS = [
    import.meta.env.VITE_SKIPPER_DEMO_USER_ID,
    import.meta.env.VITE_CHARTER_DEMO_USER_ID,
    import.meta.env.VITE_CHARTER_DEMO_USER_ID_2,
  ].filter(Boolean) as string[];

  const refreshMessages = async () => {
    if (!user?.id) return;

    try {
      // Try real messages first (dev + prod)
      const map = await fetchAndTransformMessages();
      // If empty, fall back to mock only for demo accounts
      if (!map || map.size === 0) {
        if (DEMO_USER_IDS.includes(user.id)) {
          const mockMap = buildMockMessagesGrouped(user.id, isCharter);
          setAllMessages(mockMap);
        }
        return;
      }
      setAllMessages(map);
    } catch (err) {
      console.error("Error fetching messages:", err);
      // On error, fall back to mock only for demo accounts
      if (DEMO_USER_IDS.includes(user.id)) {
        const mockMap = buildMockMessagesGrouped(user.id, isCharter);
        setAllMessages(mockMap);
      }
    }
  };

  useEffect(() => {
    refreshMessages();
  }, [user?.id, isCharter]);

  // Re-render when cached (in-session) messages are added from other views
  useEffect(() => {
    return onCacheChange(() => {
      refreshMessages();
    });
  }, [user?.id, isCharter]);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tabParam = searchParams.get("tab");

    if (tabParam === "messages" && !isCharter) {
      const insuranceMessages = JSON.parse(
        sessionStorage.getItem("insuranceMessages") || "[]"
      );
      if (insuranceMessages.length > 0) {
        setActiveConversation(insuranceMessages[0].id);
      }
    }
  }, [location, isCharter]);

  useEffect(() => {
    if (!activeConversation || !user?.id) return;

    const messages = allMessages.get(activeConversation);
    if (!messages || messages.length === 0) return;

    // if these are mock messages, mark read locally only (no Supabase writes).
    // Your mock IDs start with "sk-" or "ch-".
    const isMockConversation = messages.some(
      (m) =>
        typeof m.id === "string" &&
        (m.id.startsWith("sk-") || m.id.startsWith("ch-"))
    );
    if (isMockConversation) {
      const hasUnread = messages.some(
        (m) => !m.sentByMe && m.read?.[user.id] !== true
      );
      if (!hasUnread) return;

      const updated = messages.map((m) => {
        if (!m.sentByMe && m.read?.[user.id] !== true) {
          return { ...m, read: { ...(m.read ?? {}), [user.id]: true } };
        }
        return m;
      });
      const next = new Map(allMessages);
      next.set(activeConversation, updated);
      setAllMessages(next);
      return;
    }

    (async () => {
      await markConversationRead(activeConversation, messages);
      await refreshMessages();
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    })().catch((e) => console.error("markConversationRead effect error:", e));
  }, [activeConversation, user?.id, allMessages, markConversationRead]);

  return {
    activeConversation,
    setActiveConversation,
    allMessages,
    setAllMessages,
  };
};
