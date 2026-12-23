"use client";

import { PRESET_DURATIONS, type Config } from "@/lib/config";

interface Props {
  cfg: Config;
  inert: boolean;
  onChange: (patch: Partial<Config>) => void;
  onCustomDuration: () => void;
}

const CFG_BTN =
  "cfg-btn px-2.5 py-1.5 rounded-md text-xs text-[var(--dim)] hover:text-[var(--text)] transition-colors cursor-pointer";

export function ConfigBar({ cfg, inert, onChange, onCustomDuration }: Props) {
  const isCustomDur = cfg.mode === "time" && !PRESET_DURATIONS.includes(cfg.secs);
  return (
    <nav
      id="chromeNav"
      aria-label="Game settings"
      className="chrome-fade mt-6 flex flex-wrap items-center justify-center gap-2 sm:mt-8"
      inert={inert}
    >
      <div
        className="flex items-center gap-0.5 rounded-lg border border-[var(--muted)]/30 bg-[var(--surface)] p-1"
        role="group"
        aria-label="Modifiers"
      >
        <button
          type="button"
          aria-pressed={cfg.ducks}
          onClick={() => onChange({ ducks: !cfg.ducks })}
          className={CFG_BTN}
        >
          ~ flyers
        </button>
        <button
          type="button"
          aria-pressed={cfg.fast}
          onClick={() => onChange({ fast: !cfg.fast })}
          className={CFG_BTN}
        >
          » fast
        </button>
      </div>
      <div className="hidden h-5 w-px bg-[var(--muted)]/50 sm:block" aria-hidden="true" />
      <div
        className="flex items-center gap-0.5 rounded-lg border border-[var(--muted)]/30 bg-[var(--surface)] p-1"
        role="radiogroup"
        aria-label="Game mode"
      >
        <button
          type="button"
          role="radio"
          aria-checked={cfg.mode === "endless"}
          onClick={() => onChange({ mode: "endless" })}
          className={CFG_BTN}
        >
          endless
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={cfg.mode === "time"}
          onClick={() => onChange({ mode: "time" })}
          className={CFG_BTN}
        >
          time
        </button>
      </div>
      <div
        id="durationsGroup"
        className={`flex items-center gap-0.5 rounded-lg border border-[var(--muted)]/30 bg-[var(--surface)] p-1 ${cfg.mode === "time" ? "" : "hidden"}`}
        role="radiogroup"
        aria-label="Run duration"
      >
        {PRESET_DURATIONS.map((sec) => (
          <button
            key={sec}
            type="button"
            role="radio"
            aria-checked={cfg.mode === "time" && cfg.secs === sec}
            onClick={() => onChange({ mode: "time", secs: sec })}
            className={`${CFG_BTN} tabular-nums`}
          >
            {sec}
          </button>
        ))}
        <button
          id="btnCustomDuration"
          type="button"
          title="Set custom duration"
          aria-pressed={isCustomDur}
          onClick={onCustomDuration}
          className={`${CFG_BTN} tabular-nums`}
        >
          <span id="customDurLabel">{isCustomDur ? `${cfg.secs}s` : "custom"}</span>
        </button>
      </div>
    </nav>
  );
}
