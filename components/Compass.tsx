"use client";

import { useEffect, useState } from "react";
import { GRID, QUADRANTS, quadrantFor, type Score } from "@/lib/scoring";

const S = 400;
const H = S / 2;

function toXY({ x, y }: Score) {
  return { cx: ((x + 100) / 200) * S, cy: ((100 - y) / 200) * S };
}

type Props = {
  score?: Score | null;
  cells?: number[] | null;
  labels?: boolean;
  animate?: boolean;
  title: string;
};

export default function Compass({ score, cells, labels = true, animate = false, title }: Props) {
  const [placed, setPlaced] = useState(!animate);

  useEffect(() => {
    if (!animate) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setPlaced(true)));
    return () => cancelAnimationFrame(id);
  }, [animate]);

  const max = cells ? Math.max(1, ...cells) : 1;
  const cell = S / GRID;
  const dot = score ? toXY(score) : null;
  const dx = dot && placed ? dot.cx - H : 0;
  const dy = dot && placed ? dot.cy - H : 0;
  const dotColor = score ? quadrantFor(score).color : "#000";

  return (
    <div className="compass">
      <span />
      <span className="compass-axis">Top-down</span>
      <span />
      <span className="compass-axis left">Anti-AI</span>
      <div className="compass-board">
        <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={title}>
          <rect x={0} y={0} width={H} height={H} fill={QUADRANTS.regulator.color} opacity={0.16} />
          <rect x={H} y={0} width={H} height={H} fill={QUADRANTS.builder.color} opacity={0.16} />
          <rect x={0} y={H} width={H} height={H} fill={QUADRANTS.refuser.color} opacity={0.16} />
          <rect x={H} y={H} width={H} height={H} fill={QUADRANTS.accelerationist.color} opacity={0.16} />
          {cells?.map((n, i) =>
            n > 0 ? (
              <rect
                key={i}
                x={(i % GRID) * cell + 1}
                y={Math.floor(i / GRID) * cell + 1}
                width={cell - 2}
                height={cell - 2}
                fill="#000"
                opacity={0.08 + 0.62 * Math.sqrt(n / max)}
              />
            ) : null,
          )}
          <line x1={H} y1={0} x2={H} y2={S} stroke="#000" strokeWidth={1.5} />
          <line x1={0} y1={H} x2={S} y2={H} stroke="#000" strokeWidth={1.5} />
          {dot && (
            <g className="compass-dot" style={{ transform: `translate(${dx}px, ${dy}px)` }}>
              <circle cx={H} cy={H} r={11} fill={dotColor} stroke="#000" strokeWidth={3} />
            </g>
          )}
        </svg>
        {labels && (
          <div className="compass-labels" aria-hidden>
            <span>{QUADRANTS.regulator.name}</span>
            <span>{QUADRANTS.builder.name}</span>
            <span>{QUADRANTS.refuser.name}</span>
            <span>{QUADRANTS.accelerationist.name}</span>
          </div>
        )}
      </div>
      <span className="compass-axis right">Pro-AI</span>
      <span />
      <span className="compass-axis">Bottom-up</span>
      <span />
    </div>
  );
}
