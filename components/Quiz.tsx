"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ANSWERS, QUESTIONS } from "@/lib/questions";
import { scoreAnswers } from "@/lib/scoring";
import { api } from "@/lib/site";

const PROGRESS_KEY = "quiz-progress-v1";
export const MINE_KEY = "my-result-v1";

type Answer = number | null;

function loadProgress(): Answer[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PROGRESS_KEY) ?? "null");
    if (Array.isArray(saved) && saved.length === QUESTIONS.length) return saved;
  } catch {}
  return new Array(QUESTIONS.length).fill(null);
}

export default function Quiz() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answer[]>(() => new Array(QUESTIONS.length).fill(null));
  const [index, setIndex] = useState(0);
  const [flash, setFlash] = useState<number | null>(null);
  const busy = useRef(false);

  // Restore progress after a refresh (sessionStorage only, cleared when the tab closes).
  useEffect(() => {
    const saved = loadProgress();
    const first = saved.findIndex((a) => a === null);
    /* eslint-disable react-hooks/set-state-in-effect -- reading browser storage after hydration */
    setAnswers(saved);
    setIndex(first === -1 ? QUESTIONS.length - 1 : first);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const finish = useCallback(
    (final: number[]) => {
      const score = scoreAnswers(final);
      if (!score) return;
      sessionStorage.removeItem(PROGRESS_KEY);
      sessionStorage.setItem(MINE_KEY, `${score.x},${score.y}`);
      // Anonymous count for the "where everyone landed" map. Fire and forget.
      fetch(api("/api/submit"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: final }),
        keepalive: true,
      }).catch(() => {});
      router.push(`/result?x=${score.x}&y=${score.y}`);
    },
    [router],
  );

  const choose = useCallback(
    (value: number) => {
      if (busy.current) return;
      busy.current = true;
      const next = [...answers];
      next[index] = value;
      setAnswers(next);
      setFlash(value);
      sessionStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      window.setTimeout(() => {
        setFlash(null);
        busy.current = false;
        if (index === QUESTIONS.length - 1) {
          if (next.every((a) => a !== null)) finish(next as number[]);
          else setIndex(next.findIndex((a) => a === null));
        } else {
          setIndex(index + 1);
        }
      }, 160);
    },
    [answers, index, finish],
  );

  const back = useCallback(() => {
    if (index > 0 && !busy.current) setIndex(index - 1);
  }, [index]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 5) {
        e.preventDefault();
        choose(ANSWERS[n - 1].value);
      } else if (e.key === "ArrowLeft" || e.key === "Backspace") {
        e.preventDefault();
        back();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, back]);

  const q = QUESTIONS[index];
  const selected = flash ?? answers[index];

  return (
    <div className="wrap quiz">
      <div className="quiz-top">
        <span aria-live="polite">
          Question {index + 1} of {QUESTIONS.length}
        </span>
        <button type="button" className="back" onClick={back} disabled={index === 0}>
          Back
        </button>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={QUESTIONS.length}
        aria-valuenow={index}
        aria-label="Progress"
      >
        <div style={{ width: `${(index / QUESTIONS.length) * 100}%` }} />
      </div>
      <div className="question">
        <h2 key={q.id}>{q.text}</h2>
      </div>
      <div className="answers" role="group" aria-label="Your answer">
        {ANSWERS.map((a, i) => (
          <button
            key={a.value}
            type="button"
            className="answer"
            aria-pressed={selected === a.value}
            onClick={() => choose(a.value)}
          >
            <span className="key" aria-hidden>
              {i + 1}
            </span>
            {a.label}
          </button>
        ))}
      </div>
      <p className="quiz-hint">Keys 1 to 5 answer. Left arrow goes back.</p>
    </div>
  );
}
