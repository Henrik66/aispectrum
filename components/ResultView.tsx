"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Compass from "./Compass";
import { MINE_KEY } from "./Quiz";
import { GRID, QUADRANTS, describeAxis, quadrantFor, type QuadrantId, type Score } from "@/lib/scoring";
import { BASE_PATH, api } from "@/lib/site";

const ORDER: QuadrantId[] = ["regulator", "builder", "refuser", "accelerationist", "centrist"];

type Stats = { available: true; total: number; cells: number[] } | { available: false };

function Meter({ value, neg, pos, label }: { value: number; neg: string; pos: string; label: string }) {
  return (
    <div>
      <div className="meter-head">
        <span>{label}</span>
        <span>{describeAxis(value, neg, pos)}</span>
      </div>
      <div className="meter-track">
        <div className="meter-mark" style={{ left: `${(value + 100) / 2}%`, background: "var(--paper)" }} />
      </div>
      <div className="meter-ends">
        <span>{neg}</span>
        <span>{pos}</span>
      </div>
    </div>
  );
}

function shareOf(cells: number[]) {
  const counts: Record<QuadrantId, number> = { regulator: 0, builder: 0, refuser: 0, accelerationist: 0, centrist: 0 };
  const step = 200 / GRID;
  cells.forEach((n, i) => {
    if (!n) return;
    const x = -100 + ((i % GRID) + 0.5) * step;
    const y = 100 - (Math.floor(i / GRID) + 0.5) * step;
    counts[quadrantFor({ x, y }).id] += n;
  });
  return counts;
}

export default function ResultView({ score }: { score: Score }) {
  const q = quadrantFor(score);
  const [mine, setMine] = useState<boolean | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage after hydration
    setMine(sessionStorage.getItem(MINE_KEY) === `${score.x},${score.y}`);
  }, [score.x, score.y]);

  useEffect(() => {
    let live = true;
    // Give the anonymous submit a moment to land before reading the (CDN-cached) totals.
    const t = window.setTimeout(() => {
      fetch(api("/api/stats"))
        .then((r) => (r.ok ? r.json() : { available: false }))
        .then((s: Stats) => live && setStats(s))
        .catch(() => live && setStats({ available: false }));
    }, 400);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, []);

  const pageUrl = () => `${window.location.origin}${BASE_PATH}/result?x=${score.x}&y=${score.y}`;
  const shareLine = () => `I'm a${/^[AEIOU]/.test(q.name) ? "n" : ""} ${q.name}: "${q.tagline}" Where do you stand on AI?`;

  // Fetch the share image ahead of time: Safari only opens the share sheet if it is called right after the tap.
  const image = useRef<File | null>(null);
  useEffect(() => {
    if (!mine) return;
    let live = true;
    fetch(api(`/api/og?x=${score.x}&y=${score.y}&format=story`))
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => {
        if (live && b) image.current = new File([b], `stance-${q.id}.png`, { type: "image/png" });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [mine, score.x, score.y, q.id]);

  async function share() {
    setStatus("");
    const text = `${shareLine()}\n${pageUrl()}`;
    const file = image.current;
    try {
      if (file && navigator.canShare?.({ files: [file], text })) {
        await navigator.share({ files: [file], text });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    // No share sheet (most desktop browsers): copy the text and save the image.
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    if (file) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(a.href);
      setStatus("Copied your stance and link, and saved the image.");
    } else {
      setStatus("Copied your stance and link.");
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(pageUrl());
      setStatus("Link copied.");
    } catch {
      setStatus(pageUrl());
    }
  }

  const shares = stats?.available ? shareOf(stats.cells) : null;
  const total = stats?.available ? stats.total : 0;

  return (
    <div className="wrap">
      <section className="result">
        <div>
          <p className="result-kicker">{mine === false ? "This result" : "Your result"}</p>
          <h1>
            <span className="swatch" style={{ background: q.color }} aria-hidden />
            {q.name}
          </h1>
          <p className="result-tagline">{q.tagline}</p>
          <p className="result-summary">{q.summary}</p>
          <div className="meters">
            <Meter label="On AI itself" value={score.x} neg="Anti-AI" pos="Pro-AI" />
            <Meter label="On who decides" value={score.y} neg="Bottom-up" pos="Top-down" />
          </div>
          <div className="result-actions">
            {mine === false ? (
              <Link href="/quiz" className="btn btn-solid">
                Take the test
              </Link>
            ) : (
              <>
                <button type="button" className="btn btn-solid" onClick={share}>
                  Share
                </button>
                <button type="button" className="btn" onClick={copyLink}>
                  Copy link
                </button>
                <Link href="/quiz" className="btn">
                  Retake
                </Link>
              </>
            )}
          </div>
          <p className="status" role="status">
            {status}
          </p>
        </div>
        <div className="result-visual">
          <Compass score={score} animate title={`Result: ${q.name}, AI ${score.x}, control ${score.y}`} />
        </div>
      </section>

      {shares && total > 0 && stats?.available && (
        <section className="everyone">
          <div>
            <h2>Where everyone landed</h2>
            <p className="everyone-total">
              {total.toLocaleString("en-US")} {total === 1 ? "person has" : "people have"} taken the test.
            </p>
            <div className="share-bar" aria-hidden>
              {ORDER.filter((id) => shares[id] > 0).map((id) => (
                <span key={id} style={{ flexGrow: shares[id], background: QUADRANTS[id].color }} />
              ))}
            </div>
            <div className="shares">
              {ORDER.map((id) => (
                <div className={`share-row${id === q.id ? " is-mine" : ""}`} key={id}>
                  <span className="swatch" style={{ background: QUADRANTS[id].color }} aria-hidden />
                  <span>
                    {QUADRANTS[id].name}
                    {id === q.id ? " (you)" : ""}
                  </span>
                  <span>{Math.round((shares[id] / total) * 100)}%</span>
                </div>
              ))}
            </div>
            <p className="everyone-key">
              Each dot is a group of results. Bigger dots mean more people. The ringed dot is you.
            </p>
          </div>
          <div className="everyone-visual">
            <Compass score={score} cells={stats.cells} labels={false} title="Map of all anonymous results" />
          </div>
        </section>
      )}
    </div>
  );
}
