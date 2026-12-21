import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { QUADRANTS } from "@/lib/scoring";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";

// Link preview for the homepage (and any page without its own). Built once at deploy time.

export const alt = `${SITE_NAME}: where do you stand on AI?`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPER = "#f7f6f2";
const INK = "#000000";

export default async function Image() {
  const dir = join(process.cwd(), "app/fonts");
  const [serif, sans, sansBold] = await Promise.all([
    readFile(join(dir, "serif-500.woff")),
    readFile(join(dir, "sans-400.woff")),
    readFile(join(dir, "sans-600.woff")),
  ]);
  const host = new URL(SITE_ORIGIN).host;

  const board = 400;
  const half = (board - 6) / 2;
  const label = { fontFamily: "Sans", fontWeight: 600, fontSize: 19, color: INK } as const;
  const quad = (id: keyof typeof QUADRANTS, left: number, top: number, align: "flex-start" | "flex-end", justify: "flex-start" | "flex-end") => (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: half,
        height: half,
        display: "flex",
        alignItems: justify,
        justifyContent: align,
        padding: 14,
        background: QUADRANTS[id].color + "29",
      }}
    >
      <div style={{ ...label, textAlign: align === "flex-end" ? "right" : "left" }}>{QUADRANTS[id].name}</div>
    </div>
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: PAPER,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", width: 560 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="40" height="40" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="48" fill="#ffd23f" />
              <ellipse cx="35" cy="41" rx="4.6" ry="8" fill="#233b2a" />
              <ellipse cx="65" cy="41" rx="4.6" ry="8" fill="#233b2a" />
              <path d="M25 57 C35 78 66 78 77 55" fill="none" stroke="#233b2a" strokeWidth="5" strokeLinecap="round" />
            </svg>
            <div style={{ fontFamily: "Serif", fontWeight: 500, fontSize: 36, color: INK }}>{SITE_NAME}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ fontFamily: "Serif", fontWeight: 500, fontSize: 82, lineHeight: 1.02, letterSpacing: -1.5, color: INK }}>
              Where do you stand on AI?
            </div>
            <div style={{ fontFamily: "Sans", fontSize: 28, lineHeight: 1.3, color: INK }}>
              30 statements. Two axes. About 4 minutes.
            </div>
          </div>
          <div style={{ fontFamily: "Sans", fontWeight: 600, fontSize: 26, color: INK }}>{host}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={label}>Top-down</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={label}>Anti</div>
            <div style={{ position: "relative", display: "flex", width: board, height: board, border: `3px solid ${INK}`, background: PAPER }}>
              {quad("regulator", 0, 0, "flex-start", "flex-start")}
              {quad("builder", half, 0, "flex-end", "flex-start")}
              {quad("refuser", 0, half, "flex-start", "flex-end")}
              {quad("accelerationist", half, half, "flex-end", "flex-end")}
              <div style={{ position: "absolute", left: half - 1, top: 0, width: 2, height: board - 6, background: INK }} />
              <div style={{ position: "absolute", top: half - 1, left: 0, height: 2, width: board - 6, background: INK }} />
            </div>
            <div style={label}>Pro</div>
          </div>
          <div style={label}>Bottom-up</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Serif", data: serif, weight: 500, style: "normal" },
        { name: "Sans", data: sans, weight: 400, style: "normal" },
        { name: "Sans", data: sansBold, weight: 600, style: "normal" },
      ],
    },
  );
}
