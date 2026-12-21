import "server-only";
import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { GRID } from "./scoring";

// Storage holds only an anonymous histogram: how many results landed in each cell of a 20x20 grid.
// No answers, IPs, user agents or timestamps are stored.

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

// Without Redis we keep an in-memory store, but only in development.
const devMemory = !redis && process.env.NODE_ENV !== "production";
const mem = { total: 0, cells: new Array<number>(GRID * GRID).fill(0), hits: new Map<string, number[]>() };

export const storeAvailable = Boolean(redis) || devMemory;

const GRID_KEY = "grid:v1";
const TOTAL_KEY = "total:v1";

type Limit = { success: boolean; reset: number };

function limiter(prefix: string, tokens: number, window: `${number} ${"s" | "m" | "h"}`) {
  if (!redis) return null;
  return new Ratelimit({
    redis,
    prefix: `rl:${prefix}`,
    limiter: Ratelimit.slidingWindow(tokens, window),
    // Remembers blocked ids inside a warm function instance, so floods stop costing Redis calls.
    ephemeralCache: new Map(),
    analytics: false,
  });
}

const limiters = {
  // Per visitor: a few honest retakes are fine, scripted stuffing is not.
  submit: limiter("submit", 5, "1 h"),
  // Whole site: caps total writes per minute so an attack can't run up the bill or flood the map.
  submitGlobal: limiter("submit-global", 3000, "1 m"),
  // Share images are cached by the CDN; this only bounds cache-miss renders per visitor.
  og: limiter("og", 60, "1 m"),
};

function memLimit(key: string, tokens: number, windowMs: number): Limit {
  const now = Date.now();
  const recent = (mem.hits.get(key) ?? []).filter((t) => now - t < windowMs);
  const success = recent.length < tokens;
  if (success) recent.push(now);
  mem.hits.set(key, recent);
  return { success, reset: (recent[0] ?? now) + windowMs };
}

export async function rateLimit(kind: keyof typeof limiters, id: string): Promise<Limit> {
  const l = limiters[kind];
  if (l) {
    const r = await l.limit(id);
    return { success: r.success, reset: r.reset };
  }
  if (devMemory) {
    const conf = { submit: [5, 3600e3], submitGlobal: [3000, 60e3], og: [60, 60e3] } as const;
    const [tokens, ms] = conf[kind];
    return memLimit(`${kind}:${id}`, tokens, ms);
  }
  return { success: true, reset: 0 };
}

export async function recordCell(cell: number): Promise<void> {
  if (redis) {
    const p = redis.pipeline();
    p.hincrby(GRID_KEY, String(cell), 1);
    p.incr(TOTAL_KEY);
    await p.exec();
    return;
  }
  if (devMemory) {
    mem.cells[cell]++;
    mem.total++;
  }
}

export async function readGrid(): Promise<{ total: number; cells: number[] } | null> {
  if (redis) {
    const [hash, total] = await Promise.all([
      redis.hgetall<Record<string, number>>(GRID_KEY),
      redis.get<number>(TOTAL_KEY),
    ]);
    const cells = new Array<number>(GRID * GRID).fill(0);
    for (const [k, v] of Object.entries(hash ?? {})) {
      const i = Number(k);
      if (Number.isInteger(i) && i >= 0 && i < cells.length) cells[i] = Number(v) || 0;
    }
    return { total: Number(total) || 0, cells };
  }
  if (devMemory) return { total: mem.total, cells: [...mem.cells] };
  return null;
}

/**
 * Turns a request into an opaque rate-limit id. The IP is hashed with a secret salt and never stored;
 * the rate-limit entry expires with its window.
 */
export function clientId(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  const ip = (fwd ? fwd.split(",")[0] : req.headers.get("x-real-ip"))?.trim() || "unknown";
  const salt = process.env.RATE_LIMIT_SALT ?? "dev-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("base64url").slice(0, 22);
}
