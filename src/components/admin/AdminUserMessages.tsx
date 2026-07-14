import { useEffect, useMemo, useState } from "react";
import MessageSidebar from "@/components/dashboard/messages/MessageSidebar";
import ConversationView from "@/components/dashboard/messages/ConversationView";
import EmptyConversation from "@/components/dashboard/messages/EmptyConversation";
import { MessageProps, ConversationMessageProps } from "@/components/dashboard/messages/types";
import { fetchAllUsers } from "@/integrations/supabase/util/admin";
import { supabaseAdmin } from "@/integrations/supabase/client";

interface AdminUserMessagesProps {
  userId: string;
}

function asDate(d: any): Date {
  if (!d) return new Date();
  return d instanceof Date ? d : new Date(d);
}

const AdminUserMessages = ({ userId }: AdminUserMessagesProps) => {
    const [messagesFlat, setMessagesFlat] = useState<MessageProps[]>([]);
    const [activeConversation, setActiveConversation] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [userNameById, setUserNameById] = useState<Record<string, string>>({});

    const refresh = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabaseAdmin
                .from("messages")
                .select("*")
                .or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`)
                .order("sent_at", { ascending: false });

            if (!error && data) {
                const mapped = data.map((m: any) => ({
                    id: m.id,
                    message: m.message,
                    sent_at: asDate(m.sent_at),
                    read: m.read ?? null,
                    pinned: Boolean(m.pinned),
                    isAdminMessage: false,
                    sentByMe: m.from_user_id === userId, // Treat the viewed user as 'me'
                    from_user_id: m.from_user_id,
                    from_user_name: m.from_user_id,
                    to_user_id: m.to_user_id,
                }));
                setMessagesFlat(mapped as any);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        (async () => {
            const users = await fetchAllUsers();
            const map: Record<string, string> = {};
            for (const u of users || []) {
                map[String(u.id)] = (u.name || u.email || "").trim();
            }
            setUserNameById(map);
        })();
    }, []);

    useEffect(() => {
        if (userId) {
            refresh();
            setActiveConversation(null); // Reset when user changes
        }
    }, [userId]);

    const threads = useMemo(() => {
        const map = new Map<string, MessageProps[]>();
        
        for (const m of messagesFlat) {
            const from = m.from_user_id;
            const to = m.to_user_id;
            if (!from || !to) continue;

            const otherUserId = from === userId ? to : from;

            const fromName = userNameById[String(from)] || "Unknown user";
            const toName = userNameById[String(to)] || "Unknown user";

            const enriched = {
                ...m,
                from_user_name: fromName,
                to_user_name: toName,
            } as any;

            if (!map.has(otherUserId)) map.set(otherUserId, []);
            map.get(otherUserId)!.push(enriched);
        }

        for (const [k, list] of map.entries()) {
            list.sort((a, b) => a.sent_at.getTime() - b.sent_at.getTime());
            map.set(k, list);
        }

        return map;
    }, [messagesFlat, userId, userNameById]);

    const activeThread = useMemo(() => {
        if (!activeConversation) return [];
        return threads.get(activeConversation) || [];
    }, [threads, activeConversation]);

    const activeContact = useMemo(() => {
        if (!activeConversation || activeThread.length === 0) return null;
        return activeThread[activeThread.length - 1];
    }, [activeConversation, activeThread]);

    if (loading && messagesFlat.length === 0) {
        return <div className="p-8 text-center text-muted-foreground">Loading messages...</div>;
    }

    if (messagesFlat.length === 0) {
        return <div className="p-8 text-center text-muted-foreground">No messages found for this user.</div>;
    }

    return (
        <div className="flex border rounded-xl overflow-hidden bg-white shadow-sm h-[500px]">
            <div className="w-[300px] border-r flex flex-col">
                <MessageSidebar
                    messages={threads}
                    activeConversation={activeConversation}
                    setActiveConversation={setActiveConversation}
                />
            </div>

            <div className="flex-1 flex flex-col">
                {activeConversation ? (
                    <ConversationView
                        activeConversation={activeConversation}
                        activeContact={activeContact}
                        conversationMessages={activeThread as any}
                        newMessage=""
                        setNewMessage={() => {}}
                        handleSendMessage={() => {}}
                        isAdminMessage={false}
                        readOnly={true}
                        viewAsUserId={userId}
                    />
                ) : (
                    <EmptyConversation />
                )}
            </div>
        </div>
    );
};

export default AdminUserMessages;
