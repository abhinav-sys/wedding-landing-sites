import { cache } from "react";
import { after } from "next/server";
import type { WeddingRecord } from "@/lib/schema";

const FRESH_MS = 60_000;
const SWR_MS = 300_000;
const MAX_ENTRIES = 250;
const CF_CACHE_ORIGIN = "https://kalash-edge-cache.internal/wedding/";

type CacheEntry = {
  value: WeddingRecord | null;
  fetchedAt: number;
  refreshing?: Promise<WeddingRecord | null>;
};

const g = globalThis as typeof globalThis & {
  __kalashWeddingCache?: Map<string, CacheEntry>;
};

function storeMap(): Map<string, CacheEntry> {
  if (!g.__kalashWeddingCache) {
    g.__kalashWeddingCache = new Map();
  }
  return g.__kalashWeddingCache;
}

function getEdgeCache(): Cache | null {
  try {
    const cs = (globalThis as { caches?: { default?: Cache } }).caches;
    return cs?.default ?? null;
  } catch {
    return null;
  }
}

function setMemory(key: string, value: WeddingRecord | null) {
  const map = storeMap();
  if (map.size >= MAX_ENTRIES && !map.has(key)) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
  map.set(key, { value, fetchedAt: Date.now() });
}

async function readEdgeCache(slug: string): Promise<WeddingRecord | null | undefined> {
  const edge = getEdgeCache();
  if (!edge) return undefined;
  try {
    const hit = await edge.match(`${CF_CACHE_ORIGIN}${encodeURIComponent(slug)}`);
    if (!hit) return undefined;
    const payload = (await hit.json()) as { value: WeddingRecord | null };
    return payload.value;
  } catch {
    return undefined;
  }
}

async function writeEdgeCache(slug: string, value: WeddingRecord | null): Promise<void> {
  const edge = getEdgeCache();
  if (!edge) return;
  try {
    const res = new Response(JSON.stringify({ value }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    });
    await edge.put(`${CF_CACHE_ORIGIN}${encodeURIComponent(slug)}`, res);
  } catch {
    /* ignore edge cache write errors */
  }
}

export function runInBackground(task: () => Promise<unknown>) {
  try {
    after(task);
  } catch {
    void task();
  }
}

export async function getOrSetWeddingCache(
  slug: string,
  fetcher: () => Promise<WeddingRecord | null>,
  opts?: { bypassCache?: boolean },
): Promise<WeddingRecord | null> {
  if (opts?.bypassCache) return fetcher();

  const key = slug.trim().toLowerCase();
  const map = storeMap();
  const now = Date.now();
  const hit = map.get(key);

  if (hit) {
    const age = now - hit.fetchedAt;
    if (age < FRESH_MS) {
      return hit.value;
    }
    if (age < SWR_MS) {
      if (!hit.refreshing) {
        const refreshPromise = fetcher()
          .then((fresh) => {
            setMemory(key, fresh);
            if (fresh) void writeEdgeCache(key, fresh);
            return fresh;
          })
          .catch(() => hit.value)
          .finally(() => {
            const cur = map.get(key);
            if (cur) delete cur.refreshing;
          });
        hit.refreshing = refreshPromise;
        runInBackground(() => refreshPromise);
      }
      return hit.value;
    }
  }

  const edgeHit = await readEdgeCache(key);
  if (edgeHit !== undefined) {
    setMemory(key, edgeHit);
    return edgeHit;
  }

  const fresh = await fetcher();
  setMemory(key, fresh);
  if (fresh) {
    runInBackground(() => writeEdgeCache(key, fresh));
  }
  return fresh;
}

export const dedupePerRequest = cache;

export function invalidateWeddingCache(slug?: string) {
  const map = storeMap();
  if (!slug) {
    map.clear();
    return;
  }
  const key = slug.trim().toLowerCase();
  map.delete(key);
  const edge = getEdgeCache();
  if (edge) {
    runInBackground(() =>
      edge.delete(`${CF_CACHE_ORIGIN}${encodeURIComponent(key)}`).catch(() => false),
    );
  }
}
