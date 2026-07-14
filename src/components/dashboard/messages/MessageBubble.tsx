import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ConversationMessageProps } from "./types";

interface MessageBubbleProps {
  message: ConversationMessageProps;
  isAdminMessage?: boolean;
  isGrouped?: boolean;
  groupPosition?: "first" | "middle" | "last";
  otherUserId?: string | null;
}

const MessageBubble = ({
  message,
  isAdminMessage,
  isGrouped,
  groupPosition,
  otherUserId,
}: MessageBubbleProps) => {
  const isSeen =
    !!(message.sentByMe &&
      otherUserId &&
      message.read &&
      (message.read as Record<string, boolean>)[otherUserId] === true);
  const getGroupedBorderRadius = () => {
    if (!isGrouped) return "rounded-2xl";

    if (message.sentByMe) {
      switch (groupPosition) {
        case "first":
          return "rounded-2xl rounded-br-none";
        case "middle":
          return "rounded-2xl rounded-r-none";
        case "last":
          return "rounded-2xl rounded-tr-none";
        default:
          return "rounded-2xl";
      }
    } else {
      switch (groupPosition) {
        case "first":
          return "rounded-2xl rounded-bl-none";
        case "middle":
          return "rounded-2xl rounded-l-none";
        case "last":
          return "rounded-2xl rounded-tl-none";
        default:
          return "rounded-2xl";
      }
    }
  };

  return (
    <div
      className={`flex items-start gap-3 ${message.sentByMe ? "justify-end" : ""} ${isGrouped ? "mt-1" : ""}`}
    >
      <div
        className={`inline-flex flex-col w-fit max-w-[72%] min-w-[160px] p-4 shadow-sm
    ${message.sentByMe
            ? "bg-ocean-50 border border-ocean-100 text-gray-800"
            : "bg-gray-50 border border-gray-100 text-gray-800"} 
    ${getGroupedBorderRadius()}`}
      >
        <p className="text-sm break-words whitespace-pre-wrap">{message.message}</p>
        <div
          className={`mt-1 flex items-center gap-1 ${message.sentByMe ? "justify-end" : "justify-start"
            } text-[11px] leading-none`}
        >
          <span className="text-gray-400">
            {formatDistanceToNow(new Date(message.sent_at), { addSuffix: true })}
          </span>
          {isSeen && <span className="mx-1 text-gray-300">·</span>}
          {isSeen && <span className="font-medium text-ocean-600">Seen</span>}
        </div>

      </div>
    </div>
  );
};

export default MessageBubble;
