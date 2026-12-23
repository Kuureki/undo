"use client";

import { useSyncExternalStore } from "react";
import { bestKey, type Bests, type Config } from "@/lib/config";
import type { Runner } from "@/lib/game/engine";

interface Props {
  runner: Runner;
  cfg: Config;
  bests: Bests;
}

export function Hud({ runner, cfg, bests }: Props) {
  useSyncExternalStore(
    runner.subscribe,
    () => runner.version,
    () => 0,
  );
  const { phase, t, closeCalls } = runner;
  const score = runner.computeScore();
  const pb = bests[bestKey(cfg)] ?? 0;

  let primary: string;
  let secondary = "";
  if (cfg.mode === "time") {
    const remaining = Math.max(0, cfg.secs - t);
    primary =
      phase === "run" && remaining < 5 ? remaining.toFixed(1) : String(Math.ceil(remaining));
    secondary = `score ${score}`;
  } else {
    primary = String(score);
    secondary = phase === "run" || phase === "over" ? `${t.toFixed(1)}s` : "";
  }

  return (
    <div className="mb-1 flex min-h-[44px] items-end justify-between gap-4 px-1">
      <div className="flex items-baseline gap-4">
        <span
          id="hudPrimary"
          className="text-[32px] leading-none font-medium text-[var(--accent)] tabular-nums sm:text-[36px]"
        >
          {primary}
        </span>
        <span id="hudSecondary" className="text-xs text-[var(--dim)] tabular-nums sm:text-sm">
          {secondary}
        </span>
      </div>
      <div className="flex items-baseline gap-3 text-xs text-[var(--dim)] tabular-nums sm:text-sm">
        {closeCalls > 0 && phase === "run" ? (
          <span id="hudStreak" className="text-[var(--accent)]">
            {`+${closeCalls} close`}
          </span>
        ) : null}
        <span id="hudBest">{pb ? `best ${pb}` : ""}</span>
      </div>
    </div>
  );
}
