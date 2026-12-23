import type { GameMode } from "../config";

export type Phase = "ready" | "run" | "paused" | "over";

export interface Obstacle {
  x: number;
  w: number;
  h: number;
  lift: number;
  ch: string;
  fly: boolean;
  phase: number;
  cleared: boolean;
  minGap: number;
}

export interface Sample {
  t: number;
  speed: number;
}

export type GameEventType = "jump" | "duck" | "close";

export interface GameEvent {
  t: number;
  type: GameEventType;
}

export interface RunConfig {
  ducks: boolean;
  fast: boolean;
  mode: GameMode;
  secs: number;
  sound: boolean;
}

export interface RunSummary {
  score: number;
  reason: string;
  hit: boolean;
  cleared: number;
  time: number;
  peakSpeed: number;
  airPct: number;
  closeCalls: number;
  samples: Sample[];
  events: GameEvent[];
}

export interface RunResult extends RunSummary {
  prevBest: number;
  isPB: boolean;
}
