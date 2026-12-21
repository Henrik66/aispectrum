// One place for naming and URLs, so the final name and domain are a one-line change.

export const SITE_NAME = "AI Spectrum";

// Set NEXT_PUBLIC_BASE_PATH=/name to serve under verity.garden/name. Leave empty for a subdomain.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Public origin, used for absolute links in share previews.
export const SITE_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const REPO_URL = "https://github.com/Henrik66/aispectrum";

export function api(path: string): string {
  return `${BASE_PATH}${path}`;
}
