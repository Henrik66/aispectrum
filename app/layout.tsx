import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";
import "./globals.css";

const serif = localFont({
  src: "./fonts/gloock-latin-400-normal.woff2",
  variable: "--font-serif",
  display: "swap",
});

const sans = localFont({
  src: [
    { path: "./fonts/hanken-grotesk-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/hanken-grotesk-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: `${SITE_NAME}: where do you stand on AI?`, template: `%s | ${SITE_NAME}` },
  description:
    "A 30-question test that places you on two axes: whether AI is good or bad, and who should be in charge of it.",
};

export const viewport: Viewport = {
  themeColor: "#f7f6f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <header className="site-header">
          <Link href="/" className="wordmark">
            {SITE_NAME}
          </Link>
          <Link href="/privacy" className="nav-link">
            Privacy
          </Link>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
