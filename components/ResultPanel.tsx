"use client";

import type { Config } from "@/lib/config";
import type { RunResult } from "@/lib/game/types";
import { Sparkline } from "./Sparkline";

interface Props {
  result: RunResult;
  cfg: Config;
  onRestart: () => void;
  onOpenPalette: () => void;
}

const CELL = "bg-[var(--bg)]/50 rounded-md px-2.5 py-1.5";

export function ResultPanel({ result, cfg, onRestart, onOpenPalette }: Props) {
  const { score, prevBest, isPB, reason, cleared, time, peakSpeed, airPct, closeCalls } = result;
  const jumps = result.events.filter((e) => e.type === "jump").length;
  const ducks = result.events.filter((e) => e.type === "duck").length;
  let delta: string;
  if (isPB && prevBest > 0) delta = `+${score - prevBest} over best`;
  else if (prevBest > 0) delta = `best ${prevBest}`;
  else delta = "first recorded run";
  const mods = [
    cfg.mode === "time" ? `time ${cfg.secs}s` : "endless",
    cfg.ducks ? "flyers" : "no flyers",
    cfg.fast ? "fast" : "normal",
  ].join(" · ");

  return (
    <div
      id="resultPanel"
      className="w-full rounded-xl border border-[var(--muted)]/40 bg-[var(--surface)]/70 p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[190px_1fr]">
        <div className="flex flex-row justify-between gap-3 border-b border-[var(--muted)]/40 pb-3 md:flex-col md:justify-center md:gap-1.5 md:border-r md:border-b-0 md:pr-5 md:pb-0">
          <div>
            <div className="text-[11px] tracking-wider text-[var(--dim)] uppercase">score</div>
            <div className="flex items-baseline gap-2">
              <span
                id="resScore"
                className="text-[38px] leading-none font-medium text-[var(--accent)] tabular-nums"
              >
                {score}
              </span>
              {isPB ? (
                <span
                  id="resPbBadge"
                  className="rounded bg-[var(--accent)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--bg)]"
                >
                  PB
                </span>
              ) : null}
            </div>
          </div>
          <div className="text-right md:text-left">
            <div id="resReason" className="text-xs text-[var(--text)]">
              {reason}
            </div>
            <div id="resDelta" className="mt-0.5 text-xs text-[var(--dim)] tabular-nums">
              {delta}
            </div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div className="w-full">
            <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--dim)]">
              <span>speed &amp; inputs</span>
              <span id="resChartMeta" className="tabular-nums">
                {`${jumps} jumps · ${ducks} ducks`}
              </span>
            </div>
            <div
              id="resChartWrap"
              className="h-[68px] w-full overflow-hidden rounded-md border border-[var(--muted)]/30 bg-[var(--bg)]/60 px-1 py-1"
            >
              <Sparkline
                samples={result.samples}
                events={result.events}
                time={time}
                fast={cfg.fast}
                peakSpeed={peakSpeed}
                hit={result.hit}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <div className={CELL}>
              <div className="text-[10px] tracking-wider text-[var(--dim)] uppercase">cleared</div>
              <div id="resCleared" className="text-sm font-medium text-[var(--text)] tabular-nums">
                {cleared}
              </div>
            </div>
            <div className={CELL}>
              <div className="text-[10px] tracking-wider text-[var(--dim)] uppercase">time</div>
              <div id="resTime" className="text-sm font-medium text-[var(--text)] tabular-nums">
                {`${time.toFixed(1)}s`}
              </div>
            </div>
            <div className={CELL}>
              <div className="text-[10px] tracking-wider text-[var(--dim)] uppercase">
                peak speed
              </div>
              <div id="resPeak" className="text-sm font-medium text-[var(--text)] tabular-nums">
                {`${Math.round(peakSpeed)} px/s`}
              </div>
            </div>
            <div className={CELL}>
              <div className="text-[10px] tracking-wider text-[var(--dim)] uppercase">
                air / close
              </div>
              <div id="resAir" className="text-sm font-medium text-[var(--text)] tabular-nums">
                {`${airPct}% · ${closeCalls}`}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--muted)]/30 pt-3">
        <div id="resMods" className="text-[11px] text-[var(--dim)]">
          {mods}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            id="resBtnRestart"
            type="button"
            onClick={(e) => {
              if (e.detail) e.currentTarget.blur();
              onRestart();
            }}
            className="flex cursor-pointer items-center gap-1.5 rounded-md bg-[var(--surface-hi)] px-3 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--bg)]"
          >
            <span aria-hidden="true">↻</span>
            <span>restart</span>
          </button>
          <button
            id="resBtnPalette"
            type="button"
            onClick={(e) => {
              if (e.detail) e.currentTarget.blur();
              onOpenPalette();
            }}
            className="cursor-pointer rounded-md bg-[var(--bg)]/60 px-3 py-1.5 text-xs text-[var(--dim)] transition-colors hover:bg-[var(--surface-hi)] hover:text-[var(--text)]"
          >
            ⌘ commands
          </button>
        </div>
      </div>
    </div>
  );
}
