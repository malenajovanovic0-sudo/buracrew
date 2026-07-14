
import { v4 as uuidv4 } from "uuid";
import { ConversationMessageProps, MessageProps } from "./types";
import { useToast } from "@/hooks/use-toast";
import { getRandomResponse } from "./messageUtils";

export const useAutomatedResponseHandler = () => {
  const { toast } = useToast();

  const sendAutomatedResponse = (
    contact: MessageProps,
    setConversationMessages: React.Dispatch<React.SetStateAction<ConversationMessageProps[]>>
  ) => {
    setTimeout(() => {
      const responseMessage: ConversationMessageProps = {
        id: uuidv4(),
        from_user_id: contact.from_user_id,
        from_user_name: contact.from_user_name,
        message: getRandomResponse(contact.from_user_name),
        sent_at: new Date(),
        read: {} as { [userId: string]: boolean },
        sentByMe: false
      };

      setConversationMessages(prev => [...prev, responseMessage]);

      // toast({
      //   title: `New message from ${contact.from}`,
      //   description: responseMessage.message.substring(0, 60) + (responseMessage.message.length > 60 ? "..." : ""),
      // }); // Disabled as per user request
    }, 1500);
  };

  return { sendAutomatedResponse };
};
