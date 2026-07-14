import { v4 as uuidv4 } from "uuid";
import { ConversationMessageProps } from "./types";
import { useToast } from "@/hooks/use-toast";

export const useInsuranceMessageHandler = () => {
  const { toast } = useToast();

  const handleInsuranceResponse = (
    newMessage: string,
    contact: any,
    setConversationMessages: React.Dispatch<
      React.SetStateAction<ConversationMessageProps[]>
    >
  ) => {
    if (
      contact.from === "BuraCrew Insurance" &&
      newMessage.toLowerCase().includes("accept the offer")
    ) {
      setTimeout(() => {
        const paymentResponse: ConversationMessageProps = {
          id: uuidv4(),
          from_user_id: "insurance",
          from_user_name: "BuraCrew Insurance",
          message:
            "Thank you for accepting our offer! To proceed with payment, please click the following link: [Payment Link]. Once the payment is complete, your insurance policy will be delivered through this messaging system.",
          sent_at: new Date(),
          read: {} as { [userId: string]: boolean },
          sentByMe: false,
        };

        setConversationMessages((prev) => [...prev, paymentResponse]);

        toast({
          title: `Payment instructions from BuraCrew Insurance`,
          description:
            "Please follow the payment link to complete your insurance purchase.",
        });

        setTimeout(() => {
          const policyResponse: ConversationMessageProps = {
            id: uuidv4(),
            from_user_id: "insurance",
            from_user_name: "BuraCrew Insurance",
            message:
              "Great news! Your payment has been received and your insurance policy is now active. You can view and download your policy document here: [Insurance Policy PDF]. Your coverage is valid for 12 months starting today.",
            sent_at: new Date(),
            read: {} as { [userId: string]: boolean },
            sentByMe: false,
          };

          setConversationMessages((prev) => [...prev, policyResponse]);

          toast({
            title: `Insurance Policy Activated`,
            description:
              "Your insurance policy is now active. Check your messages for details.",
          });
        }, 8000);
      }, 2000);

      return true;
    }

    return false;
  };

  return { handleInsuranceResponse };
};
