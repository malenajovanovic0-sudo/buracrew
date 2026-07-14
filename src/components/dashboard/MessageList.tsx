import { useMessageList } from "./messages/useMessageList";
import { useConversation } from "./messages/useConversation";
import MessageSidebar from "./messages/MessageSidebar";
import ConversationView from "./messages/ConversationView";
import EmptyConversation from "./messages/EmptyConversation";
import { MessageListProps } from "./messages/types";
import { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";

const MessageList = ({ isCharter = false }: MessageListProps) => {
  const { activeConversation, setActiveConversation, allMessages } =
    useMessageList(isCharter);

  const {
    newMessage,
    setNewMessage,
    conversationMessages,
    activeContact,
    handleSendMessage,
    isActiveConversationAdmin,
  } = useConversation(allMessages, activeConversation);
  
  // State to track if we're on mobile view
  const [isMobile, setIsMobile] = useState(false);
  
  // Check if we're on mobile and update state
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px is the md breakpoint in Tailwind
    };
    
    // Initial check
    checkIfMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkIfMobile);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);
  
  // Function to go back to chat list on mobile
  const handleBackToList = () => {
    setActiveConversation(null);
  };

  return (
    <div className="flex border rounded-lg overflow-hidden h-[500px] bg-white shadow-sm">
      {/* Show sidebar on desktop or when no conversation is selected on mobile */}
      {(!isMobile || (isMobile && !activeConversation)) && (
        <div className={`${isMobile ? 'w-full' : 'w-1/3'} border-r flex flex-col`}>
          <MessageSidebar
            messages={allMessages}
            activeConversation={activeConversation}
            setActiveConversation={setActiveConversation}
          />
        </div>
      )}

      {/* Show conversation on desktop or when a conversation is selected on mobile */}
      {(!isMobile || (isMobile && activeConversation)) && (
        <div className={`${isMobile ? 'w-full' : 'flex-1'} flex flex-col`}>
          {activeConversation ? (
            <>
              {isMobile && (
                <div className="p-2 border-b bg-gray-50 flex items-center">
                  <button 
                    onClick={handleBackToList}
                    className="flex items-center text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    <span>Back to messages</span>
                  </button>
                </div>
              )}
              <ConversationView
                activeConversation={activeConversation}
                activeContact={activeContact}
                conversationMessages={conversationMessages}
                newMessage={newMessage}
                setNewMessage={setNewMessage}
                handleSendMessage={handleSendMessage}
                isAdminMessage={isActiveConversationAdmin}
              />
            </>
          ) : (
            <EmptyConversation />
          )}
        </div>
      )}
    </div>
  );
};

export default MessageList;
