import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { QUADRANTS, describeAxis, parseScore, quadrantFor, type Score } from "@/lib/scoring";
import { SITE_NAME } from "@/lib/site";
import { clientId, rateLimit } from "@/lib/store";

const fontsDir = join(process.cwd(), "app/fonts");
const fonts = Promise.all([
  readFile(join(fontsDir, "gloock-latin-400-normal.woff")),
  readFile(join(fontsDir, "hanken-grotesk-latin-400-normal.woff")),
  readFile(join(fontsDir, "hanken-grotesk-latin-600-normal.woff")),
]);

const PAPER = "#f7f6f2";
const INK = "#000000";

function Compass({ score, size: outer }: { score: Score | null; size: number }) {
  const size = outer - 6; // inside the 3px border
  const half = size / 2;
  const tint = (color: string, left: number, top: number) => (
    <div style={{ position: "absolute", left, top, width: half, height: half, background: color, opacity: 0.16 }} />
  );
  const dot = size * 0.06;
  return (
    <div style={{ position: "relative", width: outer, height: outer, display: "flex", border: `3px solid ${INK}` }}>
      {tint(QUADRANTS.regulator.color, 0, 0)}
      {tint(QUADRANTS.builder.color, half, 0)}
      {tint(QUADRANTS.refuser.color, 0, half)}
      {tint(QUADRANTS.accelerationist.color, half, half)}
      <div style={{ position: "absolute", left: half - 1, top: 0, width: 2, height: size, background: INK }} />
      <div style={{ position: "absolute", top: half - 1, left: 0, height: 2, width: size, background: INK }} />
      {score && (
        <div
          style={{
            position: "absolute",
            left: ((score.x + 100) / 200) * size - dot / 2,
            top: ((100 - score.y) / 200) * size - dot / 2,
            width: dot,
            height: dot,
            borderRadius: dot,
            background: quadrantFor(score).color,
            border: `${Math.max(3, dot * 0.12)}px solid ${INK}`,
          }}
        />
      )}
    </div>
  );
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const score = parseScore(params.get("x"), params.get("y"));
  const story = params.get("format") === "story";
  if (!score) return new Response("bad request", { status: 400 });

  const limit = await rateLimit("og", clientId(req));
  if (!limit.success) return new Response("rate limited", { status: 429, headers: { "Retry-After": "60" } });

  const [serif, sans, sansBold] = await fonts;
  const q = quadrantFor(score);
  const width = story ? 1080 : 1200;
  const height = story ? 1350 : 630;
  const compass = story ? 720 : 420;

  const axisLabel = (text: string) => (
    <div style={{ fontFamily: "Sans", fontWeight: 600, fontSize: story ? 28 : 22, color: INK }}>{text}</div>
  );

  const compassBlock = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      {axisLabel("Top-down")}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {axisLabel("Anti")}
        <Compass score={score} size={compass} />
        {axisLabel("Pro")}
      </div>
      {axisLabel("Bottom-up")}
    </div>
  );

  const textBlock = (
    <div style={{ display: "flex", flexDirection: "column", gap: story ? 18 : 14, maxWidth: story ? 900 : 520, flexShrink: 1 }}>
      <div style={{ fontFamily: "Sans", fontWeight: 600, fontSize: story ? 34 : 28, color: INK }}>{SITE_NAME}</div>
      <div style={{ fontFamily: "Serif", fontSize: story ? 104 : 76, lineHeight: 1, color: INK }}>{q.name}</div>
      <div style={{ display: "flex", flexDirection: "column", fontFamily: "Sans", fontSize: story ? 32 : 26, color: INK }}>
        <div>{describeAxis(score.x, "anti-AI", "pro-AI")}</div>
        <div>{describeAxis(score.y, "bottom-up", "top-down")}</div>
      </div>
    </div>
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: story ? "column" : "row",
          alignItems: "center",
          justifyContent: story ? "center" : "space-between",
          gap: story ? 64 : 40,
          padding: story ? 80 : 60,
          background: PAPER,
        }}
      >
        {textBlock}
        {compassBlock}
      </div>
    ),
    {
      width,
      height,
      fonts: [
        { name: "Serif", data: serif, weight: 400, style: "normal" },
        { name: "Sans", data: sans, weight: 400, style: "normal" },
        { name: "Sans", data: sansBold, weight: 600, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
    },
  );
}
