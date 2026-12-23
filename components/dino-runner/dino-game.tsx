"use client";

import { useEffect, useRef, useState } from "react";
import {
  createGame,
  tick,
  scoreOf,
  isNight,
  type DinoInput,
  type DinoState,
} from "@/lib/dino/game";
import { drawFrame, paletteFromStyle } from "./render";
import { readBest, recordBest, resetAll } from "./score-store";
import { applyTheme } from "./theme-store";

const DT = 1 / 60;

interface OverlayState {
  started: boolean;
  paused: boolean;
  gameOver: boolean;
  score: number;
}

export default function DinoGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef<HTMLDivElement>(null);
  const bestRef = useRef<HTMLDivElement>(null);
  const resumeRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<DinoInput>({ jump: false, duck: false });
  const pausedRef = useRef(false);
  const startedRef = useRef(false);
  const gameRef = useRef<DinoState>(createGame());
  const frameRef = useRef<number>(0);
  const [overlay, setOverlay] = useState<OverlayState>({
    started: false,
    paused: false,
    gameOver: false,
    score: 0,
  });

  const syncOverlay = () =>
    setOverlay({
      started: startedRef.current,
      paused: pausedRef.current,
      gameOver: gameRef.current.gameOver,
      score: scoreOf(gameRef.current),
    });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let running = true;

    const loop = () => {
      if (!running) return;
      const s = gameRef.current;
      if (startedRef.current && !pausedRef.current && !s.gameOver) {
        const r = tick(s, inputRef.current, DT);
        gameRef.current = r.state;
      }
      const palette = paletteFromStyle(isNight(gameRef.current));
      drawFrame(ctx, palette, gameRef.current, canvas.width, canvas.height);
      if (scoreRef.current) scoreRef.current.textContent = `Score: ${scoreOf(gameRef.current)}`;
      if (bestRef.current) bestRef.current.textContent = `Best: ${readBest()}`;
      setOverlay({
        started: startedRef.current,
        paused: pausedRef.current,
        gameOver: gameRef.current.gameOver,
        score: scoreOf(gameRef.current),
      });
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => {
      running = false;
      cancelAnimationFrame(frameRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (!startedRef.current || gameRef.current.gameOver) return;
        pausedRef.current = !pausedRef.current;
        if (pausedRef.current) {
          requestAnimationFrame(() => resumeRef.current?.focus());
        } else {
          requestAnimationFrame(() => canvasRef.current?.focus());
        }
        setOverlay({
          started: startedRef.current,
          paused: pausedRef.current,
          gameOver: gameRef.current.gameOver,
          score: scoreOf(gameRef.current),
        });
        return;
      }
      const action = e.code === "Space" || e.key === "ArrowUp";
      const duck = e.key === "ArrowDown";
      if (!action && !duck) return;
      e.preventDefault();
      if (action) {
        inputRef.current.jump = e.type === "keydown";
        if (e.type === "keydown") {
          if (!startedRef.current) {
            startedRef.current = true;
            setOverlay({
              started: true,
              paused: pausedRef.current,
              gameOver: gameRef.current.gameOver,
              score: scoreOf(gameRef.current),
            });
            return;
          }
          if (gameRef.current.gameOver) {
            recordBest(scoreOf(gameRef.current));
            gameRef.current = createGame();
            pausedRef.current = false;
            inputRef.current.jump = false;
            setOverlay({
              started: startedRef.current,
              paused: false,
              gameOver: false,
              score: 0,
            });
            return;
          }
        }
      }
      if (duck) inputRef.current.duck = e.type === "keydown";
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, []);

  useEffect(() => {
    const freeze = () => {
      if (startedRef.current && !gameRef.current.gameOver && !pausedRef.current) {
        pausedRef.current = true;
        setOverlay({
          started: startedRef.current,
          paused: true,
          gameOver: gameRef.current.gameOver,
          score: scoreOf(gameRef.current),
        });
      }
    };
    window.addEventListener("blur", freeze);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) freeze();
    });
    return () => {
      window.removeEventListener("blur", freeze);
      document.removeEventListener("visibilitychange", freeze);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={600}
          height={150}
          tabIndex={0}
          className="border-foreground/20 bg-background focus-visible:ring-foreground rounded border focus-visible:ring-2 focus-visible:ring-offset-2"
        />
        {(!overlay.started || overlay.paused || overlay.gameOver) && (
          <div className="bg-background/70 text-foreground absolute inset-0 flex flex-col items-center justify-center gap-3">
            {!overlay.started && !overlay.gameOver && <p>Press Space or ↑ to run</p>}
            {overlay.paused && (
              <>
                <p>Paused</p>
                <button
                  ref={resumeRef}
                  type="button"
                  className="border-foreground/30 focus-visible:ring-foreground cursor-pointer rounded border px-3 py-1 select-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  onClick={() => {
                    pausedRef.current = false;
                    syncOverlay();
                    requestAnimationFrame(() => canvasRef.current?.focus());
                  }}
                >
                  Resume
                </button>
              </>
            )}
            {overlay.gameOver && (
              <>
                <p>Game over — Score {overlay.score}</p>
                <p>Press Space to restart</p>
              </>
            )}
          </div>
        )}
      </div>
      <div className="text-foreground flex gap-4">
        <div ref={scoreRef} suppressHydrationWarning>
          Score: 0
        </div>
        <div ref={bestRef} suppressHydrationWarning>
          Best: {readBest()}
        </div>
      </div>
      <button
        type="button"
        className="border-foreground/30 text-foreground focus-visible:ring-foreground cursor-pointer rounded border px-2 py-1 select-none focus-visible:ring-2 focus-visible:ring-offset-2"
        onClick={() => {
          resetAll();
          applyTheme("chrome");
          syncOverlay();
        }}
      >
        Reset all
      </button>
    </div>
  );
}
