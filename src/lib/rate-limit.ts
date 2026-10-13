type Entry = { count: number; resetAt: number };

const store = new Map<string, Entry>();

const MAX_ENTRIES = 5000;

export function rateLimit(
  key: string,
  { limit = 5, windowMs = 15 * 60 * 1000 }: { limit?: number; windowMs?: number } = {},
): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    pruneIfNeeded(now);
    return { ok: true, retryAfterSec: 0 };
  }

  if (entry.count >= limit) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }

  entry.count += 1;
  return { ok: true, retryAfterSec: 0 };
}

export function clearRateLimit(key: string): void {
  store.delete(key);
}

function pruneIfNeeded(now: number): void {
  if (store.size <= MAX_ENTRIES) return;
  for (const [k, v] of store) {
    if (v.resetAt <= now) store.delete(k);
  }
}
