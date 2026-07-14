import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import MessageSidebar from "@/components/dashboard/messages/MessageSidebar";
import ConversationView from "@/components/dashboard/messages/ConversationView";
import EmptyConversation from "@/components/dashboard/messages/EmptyConversation";
import { MessageProps, ConversationMessageProps } from "@/components/dashboard/messages/types";
import { fetchAllUsers, sendMessageToUser } from "@/integrations/supabase/util/admin";


function asDate(d: any): Date {
    if (!d) return new Date();
    return d instanceof Date ? d : new Date(d);
}

/**
 * Admin inbox UI: 2-pane layout (threads left, conversation right),
 * matching your screenshot.
 */
const AdminMessagesInbox = () => {
    const { user, fetchMessagesFlat } = useAuth();

    const [messagesFlat, setMessagesFlat] = useState<MessageProps[]>([]);
    const [activeConversation, setActiveConversation] = useState<string | null>(null);

    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [directoryLoading, setDirectoryLoading] = useState(true);
    const refresh = async () => {
        if (!user?.id) return;
        setLoading(true);
        setError(null);
        try {
            const msgs = await fetchMessagesFlat();
            setMessagesFlat(msgs || []);
        } catch {
            setError("Failed to load messages");
        } finally {
            setLoading(false);
        }
    };
    const [userNameById, setUserNameById] = useState<Record<string, string>>({});

    useEffect(() => {
        (async () => {
            try {
                const users = await fetchAllUsers();
                const map: Record<string, string> = {};
                for (const u of users || []) {
                    map[String(u.id)] = (u.name || u.email || "").trim();
                }
                setUserNameById(map);
            } finally {
                setDirectoryLoading(false);
            }
        })();
    }, []);

    useEffect(() => {
        refresh();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id]);

    /**
     * Build Map<otherUserId, MessageProps[]>
     * Reuses MessageSidebar which expects this shape.
     */
    const threads = useMemo(() => {
        const map = new Map<string, MessageProps[]>();
        if (!user?.id) return map;

        for (const m of messagesFlat) {
            const from = m.from_user_id;
            const to = m.to_user_id;
            if (!from || !to) continue;

            // Only messages where admin is participant
            if (from !== user.id && to !== user.id) continue;

            const otherUserId = from === user.id ? to : from;

            const fromName =
                (m as any).from_user_name?.trim() ||
                userNameById[String(from)] ||
                "Unknown user";

            const toName =
                (m as any).to_user_name?.trim() ||
                userNameById[String(to)] ||
                "Unknown user";

            const enriched = {
                ...m,
                sent_at: asDate(m.sent_at),
                sentByMe: from === user.id,

                // critical: provide names so MessageItem/MessageHeader stop showing Unknown user
                from_user_name: fromName,
                to_user_name: toName,
            } as any;

            if (!map.has(otherUserId)) map.set(otherUserId, []);
            map.get(otherUserId)!.push(enriched);
        }

        // sort each thread ascending (ConversationView expects ascending)
        for (const [k, list] of map.entries()) {
            list.sort((a, b) => asDate(a.sent_at).getTime() - asDate(b.sent_at).getTime());
            map.set(k, list);
        }

        return map;
    }, [messagesFlat, user?.id, userNameById]);

    const activeThread = useMemo(() => {
        if (!activeConversation) return [];
        return threads.get(activeConversation) || [];
    }, [threads, activeConversation]);

    // MessageHeader needs a MessageProps "contact" (you pass latest)
    const activeContact = useMemo(() => {
        if (!activeConversation) return null;
        if (activeThread.length === 0) return null;
        return activeThread[activeThread.length - 1];
    }, [activeConversation, activeThread]);

    const conversationMessages: ConversationMessageProps[] = useMemo(() => {
        return activeThread.map((m) => ({
            ...(m as any),
            sent_at: asDate((m as any).sent_at),
        }));
    }, [activeThread]);

    const handleSend = async () => {
        const text = newMessage.trim();
        if (!text) return;
        if (!user) return;
        if (!activeConversation) return;

        setNewMessage("");

        try {
            // matches your AdminMessageSystem signature: sendMessageToUser(currentUser, recipientId, message)
            await sendMessageToUser(user, activeConversation, text);
            await refresh();
        } catch {
            setNewMessage(text);
            setError("Failed to send message");
        }
    };

    return (
        <Card>
            <CardHeader className="pb-4">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <CardTitle>Messages</CardTitle>
                        <CardDescription>Inbox view for admin conversations</CardDescription>
                    </div>

                    <button
                        onClick={refresh}
                        className="px-3 py-1 rounded-md bg-gray-100 text-xs hover:bg-gray-200 border"
                    >
                        Refresh
                    </button>
                </div>

                {loading && <div className="text-xs text-muted-foreground mt-2">Loading…</div>}
                {error && <div className="text-xs text-red-500 mt-2">{error}</div>}
            </CardHeader>

            <CardContent>
                {directoryLoading ? (
                    <div className="py-10 text-center text-sm text-muted-foreground">
                        Loading users…
                    </div>
                ) : (
                    <div className="flex border rounded-xl overflow-hidden bg-white shadow-sm h-[calc(100vh-320px)] min-h-[640px]">
                        <div className="w-[360px] border-r flex flex-col">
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
                                    conversationMessages={conversationMessages}
                                    newMessage={newMessage}
                                    setNewMessage={setNewMessage}
                                    handleSendMessage={handleSend}
                                    isAdminMessage={false}
                                />
                            ) : (
                                <EmptyConversation />
                            )}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default AdminMessagesInbox;