import { QUESTIONS } from "./questions";

export type Score = { x: number; y: number }; // integers, -100..100

export type QuadrantId = "regulator" | "builder" | "refuser" | "accelerationist" | "centrist";

export type Quadrant = {
  id: QuadrantId;
  name: string;
  color: string;
  tagline: string;
  summary: string;
};

export const QUADRANTS: Record<QuadrantId, Quadrant> = {
  regulator: {
    id: "regulator",
    name: "Regulator",
    color: "#3d5a80",
    tagline: "AI needs rules before it needs speed.",
    summary:
      "You think AI is doing more harm than good, and that governments need to step in. Pauses, licenses, treaties and real penalties are how you would rein it in.",
  },
  builder: {
    id: "builder",
    name: "State Builder",
    color: "#b8841c",
    tagline: "AI is too important to leave to companies.",
    summary:
      "You think AI is a huge opportunity that is too important to leave to private companies. You would have governments fund it, steer it and make sure your country leads.",
  },
  refuser: {
    id: "refuser",
    name: "Refuser",
    color: "#b0502c",
    tagline: "I'm opting out, and I don't need a law to do it.",
    summary:
      "You are skeptical of AI and don't trust governments to fix it either. You would push back directly: boycotts, union contracts, creators opting out, and simply not using it.",
  },
  accelerationist: {
    id: "accelerationist",
    name: "Open Accelerationist",
    color: "#3b7a4c",
    tagline: "Build it in the open and let anyone use it.",
    summary:
      "You think AI is good for people and that the best results come from letting anyone build with it. Open models, few gatekeepers, and a market that sorts out what works.",
  },
  centrist: {
    id: "centrist",
    name: "Centrist",
    color: "#000000",
    tagline: "Real upsides, real risks, no easy answers.",
    summary:
      "You don't lean hard in any direction. You see real upsides and real risks, and you are not sold on governments or markets having all the answers.",
  },
};

export const CENTER_RADIUS = 12;

export function clampScore(n: number): number {
  return Math.max(-100, Math.min(100, Math.round(n)));
}

/** answers[i] is -2..2 for QUESTIONS[i]. Returns null if the input is not a complete, valid answer set. */
export function scoreAnswers(answers: unknown): Score | null {
  if (!Array.isArray(answers) || answers.length !== QUESTIONS.length) return null;
  let x = 0;
  let y = 0;
  let nx = 0;
  let ny = 0;
  for (let i = 0; i < QUESTIONS.length; i++) {
    const a = answers[i];
    if (typeof a !== "number" || !Number.isInteger(a) || a < -2 || a > 2) return null;
    const q = QUESTIONS[i];
    if (q.axis === "x") {
      x += a * q.key;
      nx++;
    } else {
      y += a * q.key;
      ny++;
    }
  }
  return { x: clampScore((x / (2 * nx)) * 100), y: clampScore((y / (2 * ny)) * 100) };
}

export function quadrantFor({ x, y }: Score): Quadrant {
  if (Math.hypot(x, y) < CENTER_RADIUS) return QUADRANTS.centrist;
  if (y >= 0) return x < 0 ? QUADRANTS.regulator : QUADRANTS.builder;
  return x < 0 ? QUADRANTS.refuser : QUADRANTS.accelerationist;
}

/** Parse x/y from URL params. Returns null when missing or malformed. */
export function parseScore(x: unknown, y: unknown): Score | null {
  const px = typeof x === "string" && /^-?\d{1,3}$/.test(x) ? Number(x) : NaN;
  const py = typeof y === "string" && /^-?\d{1,3}$/.test(y) ? Number(y) : NaN;
  if (!Number.isFinite(px) || !Number.isFinite(py)) return null;
  if (Math.abs(px) > 100 || Math.abs(py) > 100) return null;
  return { x: px, y: py };
}

/** Aggregate map uses a GRID x GRID histogram. */
export const GRID = 20;

export function cellFor({ x, y }: Score): number {
  const col = Math.min(GRID - 1, Math.floor(((x + 100) / 200) * GRID));
  const row = Math.min(GRID - 1, Math.floor(((100 - y) / 200) * GRID)); // row 0 = top (top-down)
  return row * GRID + col;
}

/** Plain-language lean, e.g. "Strongly pro-AI". */
export function describeAxis(value: number, neg: string, pos: string): string {
  const a = Math.abs(value);
  if (a < 10) return "Balanced";
  const side = value < 0 ? neg : pos;
  if (a < 35) return `Slightly ${side}`;
  if (a < 70) return `Clearly ${side}`;
  return `Strongly ${side}`;
}
