"use client";

import { useEffect } from "react";
import type { QuickRestart } from "@/lib/config";
import type { Runner } from "@/lib/game/engine";

interface Options {
  runner: Runner;
  quickRestart: QuickRestart;
  paletteOpen: boolean;
  modalOpen: boolean;
  openPalette: () => void;
  closePalette: () => void;
  resetGame: () => void;
  pauseRun: () => void;
  resumeRun: () => void;
}

function isQuickRestartKey(e: KeyboardEvent, quickRestart: QuickRestart): boolean {
  if (quickRestart === "off") return false;
  if (quickRestart === "tab" && e.code === "Tab" && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
    return true;
  }
  if (quickRestart === "enter" && e.code === "Enter") return true;
  if (quickRestart === "esc" && e.code === "Escape") return true;
  return false;
}

export function useGameKeys({
  runner,
  quickRestart,
  paletteOpen,
  modalOpen,
  openPalette,
  closePalette,
  resetGame,
  pauseRun,
  resumeRun,
}: Options): void {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if ((mod && key === "k") || (mod && e.shiftKey && key === "p")) {
        e.preventDefault();
        if (paletteOpen) closePalette();
        else if (!modalOpen) openPalette();
        return;
      }
      if (paletteOpen || modalOpen) return;
      const phase = runner.phase;
      const inButton = e.target instanceof HTMLElement && e.target.tagName === "BUTTON";
      if (inButton && phase !== "run" && (e.code === "Space" || e.code === "Enter")) return;
      if (isQuickRestartKey(e, quickRestart)) {
        if (!(e.code === "Escape" && phase === "run")) {
          e.preventDefault();
          resetGame();
          return;
        }
      }
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (!e.repeat) runner.requestJump();
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        runner.setDuck(true);
      } else if (e.code === "Escape") {
        e.preventDefault();
        if (phase === "run") pauseRun();
        else if (phase === "paused") resumeRun();
        else openPalette();
      } else if (e.code === "Enter" && phase === "over") {
        e.preventDefault();
        resetGame();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        runner.releaseJump();
      }
      if (e.code === "ArrowDown" || e.code === "KeyS") runner.setDuck(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    runner,
    quickRestart,
    paletteOpen,
    modalOpen,
    openPalette,
    closePalette,
    resetGame,
    pauseRun,
    resumeRun,
  ]);
}
