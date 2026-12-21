import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";
import "./globals.css";

// Serif: Newsreader. Sans: Albert Sans. To swap a family, replace the files in app/fonts (keep the names).
const serif = localFont({
  src: [{ path: "./fonts/serif-500.woff2", weight: "500" }],
  variable: "--font-serif",
  display: "swap",
});

const sans = localFont({
  src: [
    { path: "./fonts/sans-400.woff2", weight: "400" },
    { path: "./fonts/sans-600.woff2", weight: "600" },
  ],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: `${SITE_NAME}: where do you stand on AI?`, template: `%s | ${SITE_NAME}` },
  description:
    "A 30-question test that places you on two axes: whether AI is good or bad, and who should be in charge of it.",
  openGraph: { siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f7f6f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <header className="site-header">
          <div className="brand">
            <a href="https://www.verity.garden" className="brand-smiley" aria-label="Verity home">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="48" fill="#ffd23f" />
                <ellipse cx="35" cy="41" rx="4.6" ry="8" fill="#233b2a" />
                <ellipse cx="65" cy="41" rx="4.6" ry="8" fill="#233b2a" />
                <path d="M25 57 C35 78 66 78 77 55" fill="none" stroke="#233b2a" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </a>
            <Link href="/" className="wordmark">
              {SITE_NAME}
            </Link>
          </div>
          <Link href="/privacy" className="nav-link">
            Privacy
          </Link>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
