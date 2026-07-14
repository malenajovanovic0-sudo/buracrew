import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { buildMockMessagesGrouped } from "@/components/dashboard/messages/mockGroupedMessages";

const DEMO_USER_IDS = [
  import.meta.env.VITE_SKIPPER_DEMO_USER_ID,
  import.meta.env.VITE_CHARTER_DEMO_USER_ID,
  import.meta.env.VITE_CHARTER_DEMO_USER_ID_2,
].filter(Boolean) as string[];

export const useMessages = (isCharter: boolean = false) => {
  const { user, fetchMessagesGrouped } = useAuth();

  return useQuery({
    queryKey: ["messages", user?.id, isCharter],
    queryFn: async () => {
      if (user?.id && DEMO_USER_IDS.includes(user.id)) {
        return buildMockMessagesGrouped(user.id, isCharter);
      }
      return fetchMessagesGrouped();
    },
    enabled: !!user?.id,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchOnMount: "always",
  });
};
