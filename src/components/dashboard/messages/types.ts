export interface MessageProps {
  id: string;
  avatar?: string;
  message: string;
  sent_at: Date;
  read: { [userId: string]: boolean } | null;
  pinned?: boolean;
  isAdminMessage?: boolean;
  sentByMe?: boolean;
  role?: "skipper" | "charter" | "admin";
  from_user_id: string;
  from_user_name: string;
  to_user_id: string;
  to_user_name?: string;
  phone_number?: string; // Added for WhatsApp integration
}

export interface ConversationMessageProps {
  id: string;
  from_user_id: string;
  message: string;
  sent_at: Date;
  read: { [userId: string]: boolean } | null;
  sentByMe?: boolean;
  messages?: string[];
  from_user_name: string;
}

export interface MessageListProps {
  isCharter?: boolean;
}
