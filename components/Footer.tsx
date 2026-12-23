"use client";

import { Fragment } from "react";
import type { Config } from "@/lib/config";
import type { Phase } from "@/lib/game/types";
import type { Theme } from "@/lib/themes";
import { ThemeBubble } from "./ThemeBubble";

interface Props {
  cfg: Config;
  phase: Phase;
  paletteOpen: boolean;
  modalOpen: boolean;
  modLabel: string;
  theme: Theme;
  inert: boolean;
  onOpenTheme: () => void;
}

interface Keytip {
  keys: string[];
  text: string;
}

function keytipsFor(
  cfg: Config,
  phase: Phase,
  paletteOpen: boolean,
  modalOpen: boolean,
  modLabel: string,
): Keytip[] {
  const restartKey = cfg.quickRestart !== "off" ? cfg.quickRestart : null;
  if (paletteOpen) {
    return [
      { keys: ["↑", "↓"], text: "navigate" },
      { keys: ["enter"], text: "select" },
      { keys: ["esc"], text: "close" },
    ];
  }
  if (modalOpen) {
    return [
      { keys: ["tab"], text: "focus" },
      { keys: ["enter"], text: "confirm" },
      { keys: ["esc"], text: "close" },
    ];
  }
  const restart: Keytip[] = restartKey ? [{ keys: [restartKey], text: "restart" }] : [];
  if (phase === "paused") {
    return [
      { keys: ["space"], text: "resume" },
      ...restart,
      { keys: [`${modLabel}+k`], text: "commands" },
    ];
  }
  if (phase === "over") {
    return [
      ...(restartKey ? [{ keys: [restartKey], text: "quick restart" }] : []),
      { keys: ["space"], text: "run again" },
      { keys: [`${modLabel}+k`], text: "commands" },
    ];
  }
  return [
    { keys: ["space", "↑"], text: "jump" },
    { keys: ["↓"], text: "duck" },
    ...restart,
    { keys: ["esc"], text: phase === "run" ? "pause" : "commands" },
    { keys: [`${modLabel}+k`], text: "palette" },
  ];
}

export function Footer({
  cfg,
  phase,
  paletteOpen,
  modalOpen,
  modLabel,
  theme,
  inert,
  onOpenTheme,
}: Props) {
  const tips = keytipsFor(cfg, phase, paletteOpen, modalOpen, modLabel);
  return (
    <footer
      id="chromeFooter"
      className="chrome-fade mt-4 flex flex-col items-center justify-between gap-3 border-t border-[var(--muted)]/25 pt-3 text-xs sm:flex-row"
      inert={inert}
    >
      <div
        id="footerKeytips"
        className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[var(--dim)] sm:justify-start"
      >
        {tips.map((tip, i) => (
          <span key={i} className="inline-flex items-center gap-1">
            {tip.keys.map((k, ki) => (
              <Fragment key={ki}>
                {ki > 0 ? <span className="opacity-40">/</span> : null}
                <kbd className="keychip">{k}</kbd>
              </Fragment>
            ))}
            <span className="ml-0.5">{tip.text}</span>
          </span>
        ))}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <button
          id="btnThemeIndicator"
          type="button"
          title="Switch theme"
          onClick={(e) => {
            if (e.detail) e.currentTarget.blur();
            onOpenTheme();
          }}
          className="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1 text-[var(--dim)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--text)]"
        >
          <ThemeBubble theme={theme} />
          <span id="themeIndicatorName">{theme.name}</span>
        </button>
        <span className="text-[var(--dim)]/60 select-none">v0.2</span>
      </div>
    </footer>
  );
}
