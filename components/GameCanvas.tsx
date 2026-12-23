"use client";

import { useCallback, useEffect, useRef } from "react";
import { LOGICAL_H, LOGICAL_W } from "@/lib/game/constants";
import type { Runner } from "@/lib/game/engine";
import { drawGame } from "@/lib/game/render";
import type { Phase } from "@/lib/game/types";
import type { Palette } from "@/lib/themes";

interface Props {
  runner: Runner;
  phase: Phase;
  palette: Palette;
}

export function GameCanvas({ runner, phase, palette }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const paletteRef = useRef(palette);
  const blinkRef = useRef(true);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef(0);

  const drawFrame = useCallback(() => {
    const g = ctxRef.current;
    if (!g) return;
    drawGame(g, runner, paletteRef.current, runner.phase !== "ready" || blinkRef.current);
  }, [runner]);

  const resize = useCallback(() => {
    const cv = canvasRef.current;
    const g = ctxRef.current;
    if (!cv || !g) return;
    const rect = cv.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const cssW = Math.max(300, rect.width);
    const cssH = cssW * (LOGICAL_H / LOGICAL_W);
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
    g.setTransform((cssW * dpr) / LOGICAL_W, 0, 0, (cssH * dpr) / LOGICAL_H, 0, 0);
    drawFrame();
  }, [drawFrame]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    ctxRef.current = cv.getContext("2d");
    resize();
    const observer = new ResizeObserver(() => resize());
    observer.observe(cv);
    window.addEventListener("resize", resize);
    const fonts = document.fonts;
    if (fonts?.ready) void fonts.ready.then(() => drawFrame());
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [resize, drawFrame]);

  useEffect(() => {
    if (phase !== "ready") return;
    blinkRef.current = true;
    const interval = window.setInterval(() => {
      blinkRef.current = !blinkRef.current;
      drawFrame();
    }, 540);
    return () => {
      window.clearInterval(interval);
      blinkRef.current = true;
    };
  }, [phase, drawFrame]);

  useEffect(() => {
    paletteRef.current = palette;
    drawFrame();
  }, [palette, drawFrame]);

  useEffect(() => {
    const active = phase === "run" || runner.shake > 0;
    if (!active) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      drawFrame();
      return;
    }
    lastTsRef.current = performance.now();
    let stopped = false;
    const frame = (ts: number) => {
      if (stopped) return;
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.033);
      lastTsRef.current = ts;
      if (runner.phase === "run") {
        runner.tick(dt);
      } else if (runner.shake > 0) {
        if (runner.decayShake()) {
          drawFrame();
          rafRef.current = null;
          return;
        }
      } else {
        drawFrame();
        rafRef.current = null;
        return;
      }
      drawFrame();
      rafRef.current = requestAnimationFrame(frame);
    };
    rafRef.current = requestAnimationFrame(frame);
    return () => {
      stopped = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [phase, runner, drawFrame]);

  return (
    <canvas
      ref={canvasRef}
      id="gameCanvas"
      role="img"
      aria-label="Caretrun endless runner canvas. Press Space or Up to jump, Down to duck."
      className="block aspect-[880/240] max-h-[260px] w-full cursor-pointer touch-none select-none"
      onPointerDown={(e) => {
        e.preventDefault();
        runner.requestJump();
      }}
      onPointerUp={() => runner.releaseJump()}
      onPointerCancel={() => runner.releaseJump()}
    />
  );
}
