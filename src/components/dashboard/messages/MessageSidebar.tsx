import { useState } from "react";
import MessageItem from "./MessageItem";
import MessageSearchBar from "./MessageSearchBar";
import { MessageProps } from "./types";

interface MessageSidebarProps {
  messages: Map<string, MessageProps[]>;
  activeConversation: string | null;
  setActiveConversation: (id: string) => void;
}

const MessageSidebar = ({
  messages,
  activeConversation,
  setActiveConversation,
}: MessageSidebarProps) => {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter messages based on search term

  // console.log("messages2", messages);
  const filteredMessages = new Map<string, MessageProps[]>();

  messages.forEach((msgList, key) => {
    msgList.forEach((msg) => {
      if (
        searchTerm.length > 0 ||
        (msg.from_user_name?.toLowerCase() || "").includes(
          searchTerm.toLowerCase()
        ) ||
        (msg.message?.toLowerCase() || "").includes(searchTerm.toLowerCase())
      ) {
        if (!filteredMessages.has(key)) {
          filteredMessages.set(key, []);
        }
        filteredMessages.get(key)?.push(msg);
      }
    });
  });

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      <div className="p-4 border-b bg-gray-50">
        <h3 className="font-medium mb-3">Messages</h3>
        <MessageSearchBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
      </div>

      <div className="overflow-y-auto flex-1 min-h-0 bg-[#F9FAFB]">
        {filteredMessages.size === 0 ? (
          <div className="p-4 text-center text-muted-foreground">
            No messages found
          </div>
        ) : (
          // Sort conversations by the timestamp of their most recent message (newest first)
          Array.from(filteredMessages.entries())
            .map(([key, messages]) => {
              // Find the most recent message in this conversation
              const sortedMessages = [...messages].sort((a, b) => {
                const dateA = a.sent_at instanceof Date ? a.sent_at : new Date(a.sent_at);
                const dateB = b.sent_at instanceof Date ? b.sent_at : new Date(b.sent_at);
                return dateB.getTime() - dateA.getTime();
              });
              
              // Return the conversation with its most recent message
              return {
                key,
                latestMessage: sortedMessages[0],
                timestamp: sortedMessages[0].sent_at instanceof Date 
                  ? sortedMessages[0].sent_at.getTime() 
                  : new Date(sortedMessages[0].sent_at).getTime()
              };
            })
            // Sort conversations by the timestamp of their most recent message
            .sort((a, b) => b.timestamp - a.timestamp)
            // Render each conversation
            .map(({ key, latestMessage }) => (
              <MessageItem
                key={key}
                message={latestMessage}
                isActive={activeConversation === key}
                onClick={() => setActiveConversation(key)}
              />
            ))
        )}
      </div>
    </div>
  );
};

export default MessageSidebar;
