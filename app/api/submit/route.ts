import { cellFor, scoreAnswers } from "@/lib/scoring";
import { clientId, rateLimit, recordCell, storeAvailable } from "@/lib/store";
import { SITE_ORIGIN } from "@/lib/site";

const MAX_BODY = 1024;
const noStore = { "Cache-Control": "no-store" };

function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { ...noStore, ...extra } });
}

function sameOrigin(req: Request): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = req.headers.get("origin");
  if (!origin) return true;
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  const allowed = new Set(
    [req.headers.get("host"), req.headers.get("x-forwarded-host"), new URL(SITE_ORIGIN).host].filter(Boolean),
  );
  return allowed.has(host);
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  if (!storeAvailable) return json({ error: "unavailable" }, 503);

  const len = Number(req.headers.get("content-length") ?? "0");
  if (len > MAX_BODY) return json({ error: "too large" }, 413);

  const id = clientId(req);
  const [mine, all] = await Promise.all([rateLimit("submit", id), rateLimit("submitGlobal", "all")]);
  if (!mine.success || !all.success) {
    const reset = Math.max(mine.success ? 0 : mine.reset, all.success ? 0 : all.reset);
    const retry = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    return json({ error: "rate limited" }, 429, { "Retry-After": String(retry) });
  }

  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return json({ error: "too large" }, 413);
    body = JSON.parse(text);
  } catch {
    return json({ error: "bad request" }, 400);
  }

  const score = scoreAnswers((body as { answers?: unknown })?.answers);
  if (!score) return json({ error: "bad request" }, 400);

  // Only the grid cell is kept. The answers are dropped when this function returns.
  await recordCell(cellFor(score));
  return json({ ok: true });
}
