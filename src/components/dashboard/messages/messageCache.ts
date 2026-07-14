/**
 * Lightweight in-memory cache for messages injected from outside the
 * messages tab (e.g. the "Send Message" button on the bookings list).
 *
 * Messages are kept only for the current browser session – a page refresh
 * clears them, which is the desired "cached but not stored" behaviour.
 */

import type { MessageProps } from "./types";

/** recipientUserId → MessageProps[] */
const cache = new Map<string, MessageProps[]>();

/** Listeners that get called whenever the cache changes. */
const listeners = new Set<() => void>();

export function getCachedMessages(): Map<string, MessageProps[]> {
    return cache;
}

export function pushCachedMessage(recipientId: string, msg: MessageProps) {
    const existing = cache.get(recipientId) ?? [];
    cache.set(recipientId, [...existing, msg]);
    listeners.forEach((fn) => fn());
}

/** Subscribe to cache changes; returns an unsubscribe function. */
export function onCacheChange(fn: () => void): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
}
