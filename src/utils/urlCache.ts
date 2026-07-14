/**
 * A simple cache utility for storing URLs with expiration times
 * This helps reduce the number of storage bucket calls by caching signed URLs
 */

interface CacheEntry {
  url: string;
  expiresAt: number;
}

class UrlCache {
  private cache: Map<string, CacheEntry>;

  constructor() {
    this.cache = new Map<string, CacheEntry>();
  }

  /**
   * Get a URL from the cache
   * @param key The cache key (typically userId + file path)
   * @returns The cached URL if it exists and hasn't expired, otherwise null
   */
  get(key: string): string | null {
    const entry = this.cache.get(key);

    // Return null if entry doesn't exist
    if (!entry) {
      console.debug(`[UrlCache] Cache miss: ${key}`);
      return null;
    }

    // Check if the entry has expired
    if (Date.now() > entry.expiresAt) {
      console.debug(`[UrlCache] Cache expired: ${key}`);
      this.cache.delete(key);
      return null;
    }

    console.debug(`[UrlCache] Cache hit: ${key}`);
    return entry.url;
  }

  /**
   * Store a URL in the cache with an expiration time
   * @param key The cache key (typically userId + file path)
   * @param url The URL to cache
   * @param ttlSeconds Time to live in seconds (default: 3300 seconds = 55 minutes)
   */
  set(key: string, url: string, ttlSeconds: number = 3300): void {
    const expiresAt = Date.now() + (ttlSeconds * 1000);
    this.cache.set(key, { url, expiresAt });
    console.debug(`[UrlCache] Cached: ${key} (expires in ${ttlSeconds}s)`);
  }

  /**
   * Remove an entry from the cache
   * @param key The cache key to remove
   */
  invalidate(key: string): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
      console.debug(`[UrlCache] Invalidated: ${key}`);
    }
  }

  /**
   * Remove all entries from the cache that match a prefix
   * @param keyPrefix The prefix to match
   */
  invalidateByPrefix(keyPrefix: string): void {
    for (const key of this.cache.keys()) {
      if (key.startsWith(keyPrefix)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Clear the entire cache
   */
  clear(): void {
    this.cache.clear();
  }
}

// Export a singleton instance
export const urlCache = new UrlCache();
