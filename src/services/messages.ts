// @ts-nocheck
import { supabase } from "@/integrations/supabase/client";
export interface MessageProps {
  id: string;
  from_user_id: string;
  to_user_id: string;
  message: string;
  read: boolean;
  sent_at: Date;
}

export const getMessages = async (userId: string): Promise<MessageProps[]> => {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`)
    .order("sent_at", { ascending: false });

  if (error) {
    console.error("Error fetching messages:", error);
    throw error;
  }

  return (data || []).map((message) => ({
    id: message.id,
    from_user_id: message.from_user_id,
    to_user_id: message.to_user_id,
    message: message.message,
    sent_at: new Date(message.sent_at),
    read: message.read,
  }));
};

export const sendMessage = async (
  senderId: string,
  receiverId: string,
  content: string
): Promise<MessageProps> => {
  const { data, error } = await supabase
    .from("messages")
    .insert({
      sender_id: senderId,
      receiver_id: receiverId,
      message: content,
      read: false,
    })
    .select(
      `
      *,
      sender:users!messages_sender_id_fkey(name),
      receiver:users!messages_receiver_id_fkey(name)
    `
    )
    .single();

  if (error) {
    console.error("Error sending message:", error);
    throw error;
  }

  return {
    id: data.id,
    from_user_id: data.sender.id,
    from_user_name: data.sender.name,
    message: data.message,
    sent_at: new Date(data.created_at),
    read: data.read,
  };
};

export const markMessageAsRead = async (messageId: string): Promise<void> => {
  const { error } = await supabase
    .from("messages")
    .update({ read: true })
    .eq("id", messageId);

  if (error) {
    console.error("Error marking message as read:", error);
    throw error;
  }
};
