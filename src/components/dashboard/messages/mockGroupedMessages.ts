import type { MessageProps } from "./types";
import {
    ADMIN_ID,
    CHARTER_ID,
    CAPTAIN_X_ID,
    CAPTAIN_Y_ID,
    CHARTER_NAME,
    CAPTAIN_X_NAME,
    CAPTAIN_Y_NAME,
} from "./mockData";
import { getCachedMessages } from "./messageCache";

const hours = (h: number) => 1000 * 60 * 60 * h;
const days = (d: number) => 1000 * 60 * 60 * 24 * d;

function msg(
    p: Partial<MessageProps> & { id: string; message: string; sent_at: Date }
): MessageProps {
    return {
        avatar: undefined,
        pinned: false,
        phone_number: undefined,
        read: {},
        ...p,
    } as MessageProps;
}

/* isCharter: false = Skipper, true = Charter */
export const buildMockMessagesGrouped = (
    myUserId: string,
    isCharter: boolean
): Map<string, MessageProps[]> => {
    const out = new Map<string, MessageProps[]>();
    const now = Date.now();

    if (!isCharter) {
        out.set(ADMIN_ID, [
            msg({
                id: "sk-admin-1",
                message:
                    "We have found a job for you. Please let us know if you’re interested in taking it on.",
                sent_at: new Date(now - days(5)),
                from_user_id: ADMIN_ID,
                from_user_name: "Admin",
                to_user_id: myUserId,
                
                to_user_name: CAPTAIN_X_NAME,
                sentByMe: false,
                read: { [myUserId]: true },
            }),
            msg({
                id: "sk-admin-2",
                message: "Yes, I would like to take on the job.",
                sent_at: new Date(now - days(3)),
                from_user_id: myUserId,
                from_user_name: CAPTAIN_X_NAME,
                to_user_id: ADMIN_ID,
                
                to_user_name: "Admin",
                sentByMe: true,
                read: { [ADMIN_ID]: true },
            }),
            msg({
                id: "sk-admin-3",
                message: "Update: I will no longer be available for this job.",
                sent_at: new Date(now - days(2) - hours(6)),
                from_user_id: myUserId,
                from_user_name: CAPTAIN_X_NAME,
                to_user_id: ADMIN_ID,
                
                to_user_name: "Admin",
                sentByMe: true,
                read: { [ADMIN_ID]: true },
            }),
            msg({
                id: "sk-admin-4",
                message: "Thank you for the update.",
                sent_at: new Date(now - days(2) - hours(4)),
                from_user_id: ADMIN_ID,
                from_user_name: "Admin",
                to_user_id: myUserId,
                
                to_user_name: CAPTAIN_X_NAME,
                sentByMe: false,
                read: { [myUserId]: false },
            }),
        ]);

        out.set(CHARTER_ID, [
            msg({
                id: "sk-chat-1",
                message:
                    "Thank you for taking the job. We’re excited to have you on board!",
                sent_at: new Date(now - hours(3)),
                from_user_id: CHARTER_ID,
                from_user_name: CHARTER_NAME,
                to_user_id: myUserId,
                
                to_user_name: CAPTAIN_X_NAME,
                sentByMe: false,
                read: { [myUserId]: true },
            }),
            msg({
                id: "sk-chat-2",
                message:
                    "Thank you! Quick question, is there any parking nearby the arena?",
                sent_at: new Date(now - hours(2) - 15 * 60 * 1000),
                from_user_id: myUserId,
                from_user_name: CAPTAIN_X_NAME,
                to_user_id: CHARTER_ID,
                
                to_user_name: CHARTER_NAME,
                sentByMe: true,
                read: { [CHARTER_ID]: true },
            }),
            msg({
                id: "sk-chat-3",
                message:
                    "Yes, there is a parking garage right next to the marina. I'll send you the details.",
                sent_at: new Date(now - hours(1)),
                from_user_id: CHARTER_ID,
                from_user_name: CHARTER_NAME,
                to_user_id: myUserId,
                
                to_user_name: CAPTAIN_X_NAME,
                sentByMe: false,
                read: { [myUserId]: false },
            }),
        ]);

        return out;
    }

    const tripStart = new Date(now - days(14));
    const tripEnd = new Date(now - days(10));

    out.set(ADMIN_ID, [
        msg({
            id: "ch-admin-1",
            message: `We have found a captain for your trip between ${tripStart.toLocaleDateString()} and ${tripEnd.toLocaleDateString()}.`,
            sent_at: new Date(now - days(18)),
            from_user_id: ADMIN_ID,
            from_user_name: "Admin",
            to_user_id: myUserId,
            
            to_user_name: CHARTER_NAME,
            sentByMe: false,
            read: { [myUserId]: true },
        }),
        msg({
            id: "ch-admin-2",
            message: "Thank you!",
            sent_at: new Date(now - days(18) + hours(1)),
            from_user_id: myUserId,
            from_user_name: CHARTER_NAME,
            to_user_id: ADMIN_ID,
            
            to_user_name: "Admin",
            sentByMe: true,
            read: { [ADMIN_ID]: true },
        }),
        msg({
            id: "ch-admin-3",
            message:
                "Update: Captain X is no longer available. We will find a replacement as soon as possible for you.",
            sent_at: new Date(now - days(17)),
            from_user_id: ADMIN_ID,
            from_user_name: "Admin",
            to_user_id: myUserId,
            
            to_user_name: CHARTER_NAME,
            sentByMe: false,
            read: { [myUserId]: true },
        }),
        msg({
            id: "ch-admin-4",
            message: `Good news! We’ve found ${CAPTAIN_Y_NAME} for your trip. You’ll receive their details shortly.`,
            sent_at: new Date(now - days(16) - hours(3)),
            from_user_id: ADMIN_ID,
            from_user_name: "Admin",
            to_user_id: myUserId,
            
            to_user_name: CHARTER_NAME,
            sentByMe: false,
            read: { [myUserId]: true },
        }),
        msg({
            id: "ch-admin-5",
            message: "Thank you — much appreciated.",
            sent_at: new Date(now - days(16) - hours(2)),
            from_user_id: myUserId,
            from_user_name: CHARTER_NAME,
            to_user_id: ADMIN_ID,
            
            to_user_name: "Admin",
            sentByMe: true,
            read: { [ADMIN_ID]: true },
        }),
        msg({
            id: "ch-admin-6",
            message: `Hope you had a great trip. Please could you leave a quick review for ${CAPTAIN_Y_NAME}?`,
            sent_at: new Date(now - days(7)),
            from_user_id: ADMIN_ID,
            from_user_name: "Admin",
            to_user_id: myUserId,
            
            to_user_name: CHARTER_NAME,
            sentByMe: false,
            read: { [myUserId]: true },
        }),
        msg({
            id: "ch-admin-7",
            message: `${CAPTAIN_Y_NAME} was professional, punctual, and really helpful throughout. Great communication and a smooth experience overall.`,
            sent_at: new Date(now - days(7) + hours(2)),
            from_user_id: myUserId,
            from_user_name: CHARTER_NAME,
            to_user_id: ADMIN_ID,
            
            to_user_name: "Admin",
            sentByMe: true,
            read: { [ADMIN_ID]: true },
        }),
        msg({
            id: "ch-admin-8",
            message: `Thank you for your review of ${CAPTAIN_Y_NAME}, we really appreciate the feedback.`,
            sent_at: new Date(now - days(7) + hours(3)),
            from_user_id: ADMIN_ID,
            from_user_name: "Admin",
            to_user_id: myUserId,
            
            to_user_name: CHARTER_NAME,
            sentByMe: false,
            read: { [myUserId]: false },
        }),
    ]);

    out.set(CAPTAIN_Y_ID, [
        msg({
            id: "ch-chat-1",
            message: `Hi ${CAPTAIN_Y_NAME} — thank you for taking this on. Excited to have you onboard!`,
            sent_at: new Date(now - days(15)),
            from_user_id: myUserId,
            from_user_name: CHARTER_NAME,
            to_user_id: CAPTAIN_Y_ID,
            
            to_user_name: CAPTAIN_Y_NAME,
            sentByMe: true,
            read: { [CAPTAIN_Y_ID]: true },
        }),
        msg({
            id: "ch-chat-2",
            message:
                "Thanks! Quick question, is there any parking available near the arena?",
            sent_at: new Date(now - days(15) + hours(1)),
            from_user_id: CAPTAIN_Y_ID,
            from_user_name: CAPTAIN_Y_NAME,
            to_user_id: myUserId,
            
            to_user_name: CHARTER_NAME,
            sentByMe: false,
            read: { [myUserId]: false },
        }),
    ]);

    // Merge in any cached (in-session) messages
    const cached = getCachedMessages();
    cached.forEach((msgs, recipientId) => {
        const existing = out.get(recipientId) ?? [];
        out.set(recipientId, [...existing, ...msgs]);
    });

    return out;
};
