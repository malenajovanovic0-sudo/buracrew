import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from "uuid";
import { MessageProps, ConversationMessageProps } from "./types";
import { useInsuranceMessageHandler } from "./InsuranceMessageHandler";
import { useAutomatedResponseHandler } from "./AutomatedResponseHandler";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useConversation = (
  allMessages: Map<string, MessageProps[]>,
  activeConversation: string | null
) => {
  const [newMessage, setNewMessage] = useState("");
  const [conversationMessages, setConversationMessages] = useState<
    ConversationMessageProps[]
  >([]);
  const { handleInsuranceResponse } = useInsuranceMessageHandler();
  const { sendAutomatedResponse } = useAutomatedResponseHandler();
  const { toast } = useToast();
  const { user: currentUser, sendMessage } = useAuth();

  const activeContact = activeConversation
    ? (allMessages.get(activeConversation)?.[0] ?? null)
    : null;

  useEffect(() => {
    if (activeConversation) {
      const messages = allMessages.get(activeConversation) ?? [];
      setConversationMessages(messages);
    }
  }, [activeConversation, allMessages]);

  const handleSendMessage = async () => {
    if (newMessage.trim() === "" || !activeConversation) return;

    if (!currentUser) {
      toast({ title: "You must be logged in to send messages." });
      return;
    }

    const contact = allMessages.get(activeConversation)?.[0] ?? null;

    if (!contact) return;

    // Determine the other user's ID from the conversation
    const otherUserId =
      activeConversation !== currentUser.id
        ? activeConversation
        : contact.from_user_id === currentUser.id
          ? (contact as any).to_user_id ?? contact.from_user_id
          : contact.from_user_id;

    // Pushes a fake message to the UI immediately for a better UX then saves it to supabase
    const optimisticId = uuidv4();
    setConversationMessages((prev) => [
      ...prev,
      {
        id: optimisticId,
        from_user_id: "You",
        from_user_name: "You",
        message: newMessage,
        sent_at: new Date(),
        read: { [contact.from_user_id]: false },
        sentByMe: true,
        messages: [newMessage],
      },
    ]);


    setNewMessage("");

    const isInsuranceHandled = handleInsuranceResponse(
      newMessage,
      contact,
      setConversationMessages
    );

    // this is to make sure only admins get automated responses and not when texting charters or skippers
    if (!isInsuranceHandled && isActiveConversationAdmin) {
      sendAutomatedResponse(contact, setConversationMessages);
    }
    try {
      const text = newMessage.trim();
      await sendMessage(otherUserId, text);
    } catch (e: any) {
      toast({
        title: "Failed to send message",
        description: e?.message ?? "Please try again.",
        variant: "destructive",
      });
    }

  };

  const isActiveConversationAdmin = activeConversation
    ? Boolean(
      (allMessages.get(activeConversation) ?? []).find(
        (m) => m.role === "admin"
      )
    )
    : false;

  return {
    newMessage,
    setNewMessage,
    conversationMessages,
    setConversationMessages,
    activeContact,
    handleSendMessage,
    isActiveConversationAdmin,
  };
};
