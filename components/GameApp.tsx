"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { beep } from "@/lib/audio";
import type { PaletteBase } from "@/lib/commands";
import { bestKey, DEFAULT_CFG, type Config } from "@/lib/config";
import {
  getCoarsePointer,
  getFalse,
  getModLabel,
  getModLabelServer,
  getTrue,
  subscribeCoarse,
  subscribeNoop,
} from "@/lib/env";
import { Runner } from "@/lib/game/engine";
import type { Phase, RunResult } from "@/lib/game/types";
import {
  clearBests,
  getPersistedServerSnapshot,
  getPersistedSnapshot,
  recordBest,
  subscribePersisted,
  updateConfig,
} from "@/lib/store";
import { applyTheme, THEMES, type ThemeName } from "@/lib/themes";
import type { ToastItem, ToastKind } from "@/lib/toast";
import { useGameKeys } from "@/hooks/useGameKeys";
import { CommandPalette } from "./CommandPalette";
import { ConfigBar } from "./ConfigBar";
import { Footer } from "./Footer";
import { GameCanvas } from "./GameCanvas";
import { Header } from "./Header";
import { Hud } from "./Hud";
import { GameModal, type ModalKind } from "./Modals";
import { ReadyPanel } from "./ReadyPanel";
import { ResultPanel } from "./ResultPanel";
import { Toasts } from "./Toasts";
import { TouchControls } from "./TouchControls";

let toastSeq = 0;

export function GameApp() {
  const [runner] = useState(
    () =>
      new Runner({
        ducks: DEFAULT_CFG.ducks,
        fast: DEFAULT_CFG.fast,
        mode: DEFAULT_CFG.mode,
        secs: DEFAULT_CFG.secs,
        sound: DEFAULT_CFG.sound,
      }),
  );
  const { cfg, bests } = useSyncExternalStore(
    subscribePersisted,
    getPersistedSnapshot,
    getPersistedServerSnapshot,
  );
  const mounted = useSyncExternalStore(subscribeNoop, getTrue, getFalse);
  const coarsePointer = useSyncExternalStore(subscribeCoarse, getCoarsePointer, getFalse);
  const modLabel = useSyncExternalStore(subscribeNoop, getModLabel, getModLabelServer);

  const [themePreview, setThemePreview] = useState<ThemeName | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteGroup, setPaletteGroup] = useState<"theme" | null>(null);
  const [modal, setModal] = useState<ModalKind | null>(null);
  const [chromeAwake, setChromeAwake] = useState(false);
  const [touchTouched, setTouchTouched] = useState(false);

  const phase = useSyncExternalStore(
    runner.subscribe,
    () => runner.phase,
    () => "ready" as Phase,
  );

  const pushToast = useCallback((message: string, kind: ToastKind = "info") => {
    const id = (toastSeq += 1);
    setToasts((prev) => [...prev.slice(-2), { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);
  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const activeTheme = themePreview ?? cfg.theme;
  const theme = THEMES[activeTheme];

  useEffect(() => {
    if (!mounted) return;
    applyTheme(activeTheme, { persist: themePreview === null });
  }, [mounted, activeTheme, themePreview]);

  useEffect(() => {
    runner.configure({
      ducks: cfg.ducks,
      fast: cfg.fast,
      mode: cfg.mode,
      secs: cfg.secs,
      sound: cfg.sound,
    });
  }, [runner, cfg.ducks, cfg.fast, cfg.mode, cfg.secs, cfg.sound]);

  useEffect(() => {
    runner.setOnEnd((summary) => {
      const state = getPersistedSnapshot();
      const key = bestKey(state.cfg);
      const prevBest = state.bests[key] ?? 0;
      const isPB = summary.score > prevBest;
      if (isPB) {
        recordBest(key, summary.score);
        pushToast(`New personal best: ${summary.score}`, "accent");
      }
      setChromeAwake(false);
      setResult({ ...summary, prevBest, isPB });
    });
    return () => runner.setOnEnd(null);
  }, [runner, pushToast]);

  const pauseRun = useCallback(() => {
    setChromeAwake(false);
    runner.pause();
  }, [runner]);
  const resumeRun = useCallback(() => {
    runner.resume();
  }, [runner]);

  useEffect(() => {
    const onBlur = () => {
      runner.setDuck(false);
      pauseRun();
    };
    const onVisibility = () => {
      if (document.hidden) pauseRun();
    };
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [runner, pauseRun]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") setTouchTouched(true);
    };
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  useEffect(() => {
    if (phase !== "run") return;
    let last: { x: number; y: number } | null = null;
    let timer: number | undefined;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (!last) {
        last = { x: e.clientX, y: e.clientY };
        return;
      }
      const dist = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      if (dist > 24) {
        last = { x: e.clientX, y: e.clientY };
        setChromeAwake(true);
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          if (runner.phase === "run") setChromeAwake(false);
        }, 1800);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.clearTimeout(timer);
    };
  }, [phase, runner]);

  const applyConfig = useCallback((patch: Partial<Config>) => {
    updateConfig(patch);
  }, []);

  const resetGame = useCallback(() => {
    setChromeAwake(false);
    runner.reset();
  }, [runner]);

  const toggleSound = useCallback(() => {
    const next = !cfg.sound;
    updateConfig({ sound: next });
    if (next) beep(520, 0.06);
    pushToast(`Audio: ${next ? "on" : "off"}`);
  }, [cfg.sound, pushToast]);

  const toggleFocus = useCallback(() => {
    const next = !cfg.focusMode;
    updateConfig({ focusMode: next });
    pushToast(`Focus mode: ${next ? "on" : "off"}`);
  }, [cfg.focusMode, pushToast]);

  const openPalette = useCallback(
    (initial: "theme" | null = null) => {
      if (runner.phase === "run") pauseRun();
      setPaletteGroup(initial);
      setPaletteOpen(true);
    },
    [runner, pauseRun],
  );
  const closePalette = useCallback(() => {
    setPaletteOpen(false);
    setPaletteGroup(null);
    setThemePreview(null);
  }, []);
  const openRootPalette = useCallback(() => openPalette(null), [openPalette]);
  const openThemePalette = useCallback(() => openPalette("theme"), [openPalette]);

  const previewTheme = useCallback((name: ThemeName) => setThemePreview(name), []);
  const clearThemePreview = useCallback(() => setThemePreview(null), []);

  const openCustomDuration = useCallback(() => setModal("duration"), []);
  const openResetBests = useCallback(() => setModal("reset-bests"), []);
  const closeModal = useCallback(() => setModal(null), []);

  const applyDuration = useCallback(
    (secs: number) => {
      updateConfig({ mode: "time", secs });
      runner.reset();
      setModal(null);
      pushToast(`Timed mode set to ${secs}s`, "accent");
    },
    [runner, pushToast],
  );

  const resetBests = useCallback(() => {
    clearBests();
    setModal(null);
    pushToast("Personal bests cleared", "info");
  }, [pushToast]);

  const paletteBase = useMemo<PaletteBase>(
    () => ({
      cfg,
      toast: pushToast,
      applyConfig,
      previewTheme,
      clearThemePreview,
      resetGame,
      openCustomDuration,
      openResetBests,
    }),
    [
      cfg,
      pushToast,
      applyConfig,
      previewTheme,
      clearThemePreview,
      resetGame,
      openCustomDuration,
      openResetBests,
    ],
  );

  useGameKeys({
    runner,
    quickRestart: cfg.quickRestart,
    paletteOpen,
    modalOpen: modal !== null,
    openPalette: openRootPalette,
    closePalette,
    resetGame,
    pauseRun,
    resumeRun,
  });

  const onDuck = useCallback((active: boolean) => runner.setDuck(active), [runner]);
  const onJumpDown = useCallback(() => runner.requestJump(), [runner]);
  const onJumpUp = useCallback(() => runner.releaseJump(), [runner]);
  const onPauseToggle = useCallback(() => {
    if (runner.phase === "run") pauseRun();
    else if (runner.phase === "paused") resumeRun();
  }, [runner, pauseRun, resumeRun]);

  const chromeInert = phase === "run" && !chromeAwake;
  const shellClass = [
    "app-shell min-h-dvh flex justify-center antialiased selection:bg-[var(--accent)] selection:text-[var(--bg)]",
    phase === "run" ? "is-playing" : "",
    cfg.focusMode ? "focus-mode" : "",
    chromeAwake ? "chrome-awake" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={shellClass}>
      <div className="flex min-h-dvh w-full max-w-[1040px] flex-col px-4 pt-6 pb-5 sm:px-8">
        <Header
          cfg={cfg}
          inert={chromeInert}
          modLabel={modLabel}
          onSound={toggleSound}
          onFocus={toggleFocus}
          onOpenPalette={openRootPalette}
          onReset={resetGame}
        />
        <ConfigBar
          cfg={cfg}
          inert={chromeInert}
          onChange={applyConfig}
          onCustomDuration={openCustomDuration}
        />
        <main className="flex flex-1 flex-col justify-center py-6">
          <div className="mx-auto w-full max-w-[920px]">
            <Hud runner={runner} cfg={cfg} bests={bests} />
            <div className="relative w-full">
              <GameCanvas runner={runner} phase={phase} palette={theme.vars} />
              {phase === "paused" ? (
                <div
                  id="pauseOverlay"
                  className="absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-[var(--bg)]/70 backdrop-blur-[2px]"
                >
                  <div className="text-lg font-medium tracking-tight text-[var(--text)]">
                    paused
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-[var(--dim)]">
                    <kbd className="keychip">space</kbd>
                    <span>resume</span>
                    <span className="opacity-40">·</span>
                    <kbd className="keychip" id="pauseRestartKey">
                      {cfg.quickRestart !== "off" ? cfg.quickRestart : "enter"}
                    </kbd>
                    <span>restart</span>
                  </div>
                </div>
              ) : null}
            </div>
            <section
              id="statusArea"
              aria-live="polite"
              className="mt-5 flex min-h-[156px] flex-col items-center justify-start"
            >
              {phase === "ready" ? <ReadyPanel cfg={cfg} /> : null}
              {phase === "over" && result ? (
                <ResultPanel
                  result={result}
                  cfg={cfg}
                  onRestart={resetGame}
                  onOpenPalette={openRootPalette}
                />
              ) : null}
            </section>
            <TouchControls
              visible={coarsePointer || touchTouched}
              onDuck={onDuck}
              onJumpDown={onJumpDown}
              onJumpUp={onJumpUp}
              onPauseToggle={onPauseToggle}
            />
          </div>
        </main>
        <Footer
          cfg={cfg}
          phase={phase}
          paletteOpen={paletteOpen}
          modalOpen={modal !== null}
          modLabel={modLabel}
          theme={theme}
          inert={chromeInert}
          onOpenTheme={openThemePalette}
        />
      </div>
      <CommandPalette
        key={paletteOpen ? "palette-open" : "palette-closed"}
        open={paletteOpen}
        initialGroup={paletteOpen ? paletteGroup : null}
        base={paletteBase}
        onClose={closePalette}
      />
      <GameModal
        key={modal ?? "modal-closed"}
        open={modal !== null}
        kind={modal}
        secs={cfg.secs}
        onClose={closeModal}
        onApplyDuration={applyDuration}
        onResetBests={resetBests}
        onToast={pushToast}
      />
      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
