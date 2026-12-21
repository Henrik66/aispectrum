# Stance

A 30-question test that places people on two axes:

- **X, valence:** anti-AI to pro-AI. Is AI good for us?
- **Y, control:** bottom-up to top-down. Who should be in charge of it: people, markets and communities, or governments and institutions?

Quadrants: Regulator (anti, top-down), State Builder (pro, top-down), Refuser (anti, bottom-up), Open Accelerationist (pro, bottom-up), plus Centrist near the middle.

Questions live in `lib/questions.ts`, scoring and quadrant copy in `lib/scoring.ts`, the name and URLs in `lib/site.ts`.

## How it handles load

- Landing, quiz and privacy pages are static and served from the CDN. Scoring happens in the browser.
- `/result` is rendered per request but is light (no data fetching).
- `POST /api/submit` takes the 30 answers, re-scores them on the server, adds 1 to one of 400 grid cells and discards the answers. Limits: 5 per visitor per hour, 3000 per minute site-wide, 1 KB body, same-origin only.
- `GET /api/stats` is cached by the CDN for 30 seconds, so reads barely touch Redis.
- `GET /api/og` renders share images. Responses are cached for a year (results are deterministic); cache misses are limited to 60 per visitor per minute.
- Visitor ids for rate limiting are salted SHA-256 hashes of the IP and expire with the window. Nothing personal is stored.

For extra protection once it's live, add a Vercel Firewall rate-limit rule on `/api/*` and consider Vercel BotID on `/api/submit`.

## Develop

```bash
npm install
npm run dev
```

Without Redis env vars, dev uses an in-memory store. In production without Redis, the map is hidden and the quiz still works.

## Deploy (Vercel)

1. Import the repo in Vercel.
2. Add "Upstash for Redis" from the Vercel Marketplace and connect it to the project.
3. Set `RATE_LIMIT_SALT` and `NEXT_PUBLIC_SITE_URL` (see `.env.example`).
4. Domain:
   - **Subdomain (recommended):** add `stance.verity.garden` as a domain on this project.
   - **Path:** set `NEXT_PUBLIC_BASE_PATH=/stance`, then in the verity.garden project add a rewrite from `/stance/:path*` to `https://<this-project>.vercel.app/stance/:path*`.
