"use client";

import type { Config } from "@/lib/config";

interface Props {
  cfg: Config;
  inert: boolean;
  modLabel: string;
  onSound: () => void;
  onFocus: () => void;
  onOpenPalette: () => void;
  onReset: () => void;
}

export function Header({ cfg, inert, modLabel, onSound, onFocus, onOpenPalette, onReset }: Props) {
  return (
    <header
      id="chromeHeader"
      className="chrome-fade flex items-center justify-between gap-4"
      inert={inert}
    >
      <div className="flex items-center gap-3">
        <a
          href="#top"
          id="logoReset"
          className="group -ml-1 flex items-baseline gap-0.5 rounded-md px-1 no-underline"
          title="Reset run"
          onClick={(e) => {
            e.preventDefault();
            onReset();
          }}
        >
          <span className="mr-1.5 inline-block h-6 w-1.5 translate-y-[2px] rounded-[1px] bg-[var(--accent)] group-hover:opacity-80" />
          <h1 className="font-display text-[28px] leading-none font-normal tracking-tight text-[var(--text)] sm:text-[32px]">
            caret<span className="text-[var(--accent)]">run</span>
          </h1>
        </a>
        <span className="hidden rounded border border-[var(--muted)]/40 bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--dim)] sm:inline-block">
          did.undo.it
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          id="btnSound"
          type="button"
          aria-pressed={cfg.sound}
          title="Toggle synth audio"
          onClick={(e) => {
            if (e.detail) e.currentTarget.blur();
            onSound();
          }}
          className="cfg-btn flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs text-[var(--dim)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--text)]"
        >
          <span aria-hidden="true">{cfg.sound ? "♫" : "♪"}</span>
          <span className="hidden sm:inline">{cfg.sound ? "sound" : "mute"}</span>
        </button>
        <button
          id="btnFocus"
          type="button"
          aria-pressed={cfg.focusMode}
          title="Toggle focus mode"
          onClick={(e) => {
            if (e.detail) e.currentTarget.blur();
            onFocus();
          }}
          className="cfg-btn flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs text-[var(--dim)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--text)]"
        >
          <span aria-hidden="true">○</span>
          <span className="hidden sm:inline">focus</span>
        </button>
        <button
          id="btnPalette"
          type="button"
          title="Open command palette"
          onClick={(e) => {
            if (e.detail) e.currentTarget.blur();
            onOpenPalette();
          }}
          className="flex h-8 cursor-pointer items-center gap-2 rounded-md border border-[var(--muted)]/40 bg-[var(--surface)] px-2.5 text-xs text-[var(--dim)] transition-colors hover:bg-[var(--surface-hi)] hover:text-[var(--text)]"
        >
          <span>commands</span>
          <kbd className="keychip" id="paletteHintKbd">{`${modLabel}+k`}</kbd>
        </button>
      </div>
    </header>
  );
}
