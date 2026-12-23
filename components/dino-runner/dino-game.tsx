"use client";

import { useEffect, useRef } from "react";
import {
  createGame,
  tick,
  scoreOf,
  isNight,
  type DinoInput,
  type DinoState,
} from "@/lib/dino/game";
import { drawFrame, paletteFromStyle } from "./render";

const DT = 1 / 60;

export default function DinoGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<DinoInput>({ jump: false, duck: false });
  const pausedRef = useRef(false);
  const gameRef = useRef<DinoState>(createGame());
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let running = true;

    const loop = () => {
      if (!running) return;
      const s = gameRef.current;
      if (!pausedRef.current && !s.gameOver) {
        const r = tick(s, inputRef.current, DT);
        gameRef.current = r.state;
      }
      const palette = paletteFromStyle(isNight(gameRef.current));
      drawFrame(ctx, palette, gameRef.current, canvas.width, canvas.height);
      if (scoreRef.current) scoreRef.current.textContent = `Score: ${scoreOf(gameRef.current)}`;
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
        pausedRef.current = !pausedRef.current;
        return;
      }
      if (e.code === "Space" || e.key === "ArrowUp") {
        e.preventDefault();
        inputRef.current.jump = e.type === "keydown";
        if (e.type === "keydown" && gameRef.current.gameOver) {
          gameRef.current = createGame();
          pausedRef.current = false;
        }
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        inputRef.current.duck = e.type === "keydown";
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-2">
      <canvas
        ref={canvasRef}
        width={600}
        height={150}
        tabIndex={0}
        className="border-foreground/20 bg-background focus-visible:ring-foreground w-full max-w-3xl rounded border focus-visible:ring-2 focus-visible:ring-offset-2"
      />
      <div ref={scoreRef} className="text-foreground">
        Score: 0
      </div>
    </div>
  );
}
