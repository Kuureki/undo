"use client";

import type { GameEvent, Sample } from "@/lib/game/types";

const W = 420;
const H = 60;
const PAD_X = 10;
const PAD_Y = 10;

interface Props {
  samples: Sample[];
  events: GameEvent[];
  time: number;
  fast: boolean;
  peakSpeed: number;
  hit: boolean;
}

export function Sparkline({ samples, events, time, fast, peakSpeed, hit }: Props) {
  const maxT = Math.max(0.5, time);
  const minSpd = fast ? 500 : 360;
  const maxSpd = Math.max(minSpd + 80, peakSpeed + 20);
  const xOf = (t: number) => PAD_X + (t / maxT) * (W - PAD_X * 2);
  const yOf = (spd: number) => H - PAD_Y - ((spd - minSpd) / (maxSpd - minSpd)) * (H - PAD_Y * 2);
  const last = samples[samples.length - 1] ?? { t: time, speed: peakSpeed };
  const points = samples.map((s) => `${xOf(s.t).toFixed(1)},${yOf(s.speed).toFixed(1)}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className="block h-full w-full"
      aria-hidden="true"
    >
      <line
        x1={PAD_X}
        x2={W - PAD_X}
        y1={H - PAD_Y}
        y2={H - PAD_Y}
        stroke="var(--muted)"
        strokeOpacity="0.45"
        strokeDasharray="3 3"
      />
      {events.map((ev, i) => {
        const x = xOf(ev.t).toFixed(1);
        const y2 = ev.type === "close" ? H - 14 : ev.type === "jump" ? H - 10 : H - 7;
        return (
          <line
            key={i}
            x1={x}
            x2={x}
            y1={H - 3}
            y2={y2}
            stroke={ev.type === "close" ? "var(--accent)" : "var(--dim)"}
            strokeOpacity={ev.type === "close" ? 0.95 : 0.45}
            strokeWidth={ev.type === "close" ? 2 : 1.25}
          />
        );
      })}
      {samples.length > 1 ? (
        <polyline
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      ) : null}
      <circle
        cx={xOf(last.t).toFixed(1)}
        cy={yOf(last.speed).toFixed(1)}
        r="4"
        fill={hit ? "var(--error)" : "var(--accent)"}
      />
    </svg>
  );
}
