import { readGrid } from "@/lib/store";

// Everyone sees the same numbers, so the CDN serves this. The function runs at most about twice a minute
// per region no matter how much traffic there is.
const cached = { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=300" };

export async function GET() {
  try {
    const grid = await readGrid();
    if (!grid) return Response.json({ available: false }, { headers: cached });
    return Response.json({ available: true, ...grid }, { headers: cached });
  } catch {
    return Response.json({ available: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
