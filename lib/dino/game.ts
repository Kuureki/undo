// Chrome-feel T-Rex runner core: pure state machine, no rendering, no DOM.
// Obstacle sequence is deterministic so playthroughs are reproducible.

export type ObstacleKind = "cactus" | "ptero";
export type PteroBand = "low" | "mid" | "high";

export interface ObstacleView {
  type: ObstacleKind;
  band?: PteroBand;
  x: number;
  width: number;
  height: number;
  y: number;
}

export interface DinoState {
  distance: number;
  speed: number;
  score: number;
  night: boolean;
  nightEmitted: boolean;
  alt: number;
  vy: number;
  holdTime: number;
  jumpPressed: boolean;
  ducked: boolean;
  airborne: boolean;
  obstacles: ObstacleView[];
  spawnCount: number;
  lastSpawnDistance: number;
  alive: boolean;
  gameOver: boolean;
}

export interface GameEvent {
  type: "collision" | "score" | "night";
}

export interface DinoInput {
  jump: boolean;
  duck: boolean;
}

const W = 600;
const GROUND_Y = 120;
const JUMP_V = 600;
const GRAVITY = 1800;
const MAX_HOLD = 0.35;
const BASE_SPEED = 240;
const MAX_SPEED = 700;
const SPEED_RAMP = 0.12;

export const sequence: Array<{ kind: ObstacleKind; band?: PteroBand }> = [
  { kind: "cactus" },
  { kind: "cactus" },
  { kind: "cactus" },
  { kind: "ptero", band: "low" },
  { kind: "cactus" },
  { kind: "ptero", band: "high" },
  { kind: "cactus" },
  { kind: "ptero", band: "mid" },
  { kind: "cactus" },
  { kind: "ptero", band: "low" },
];

const cactusHeights = [34, 46];
const pteroHeights: Record<PteroBand, number> = { low: 16, mid: 20, high: 22 };

export function createGame(): DinoState {
  return {
    distance: 0,
    speed: BASE_SPEED,
    score: 0,
    night: false,
    nightEmitted: false,
    alt: 0,
    vy: 0,
    holdTime: 0,
    jumpPressed: false,
    ducked: false,
    airborne: false,
    obstacles: [],
    spawnCount: 0,
    lastSpawnDistance: -9999,
    alive: true,
    gameOver: false,
  };
}

const STAND_H = 42;
const DUCK_H = 22;

function spawnNext(s: DinoState) {
  const spec = sequence[s.spawnCount % sequence.length];
  s.spawnCount += 1;
  s.lastSpawnDistance = s.distance;
  const x = W + 40;
  if (spec.kind === "cactus") {
    const h = cactusHeights[s.spawnCount % cactusHeights.length];
    s.obstacles.push({ type: "cactus", x, width: 24, height: h, y: GROUND_Y - h });
  } else {
    const band = spec.band ?? "low";
    const h = pteroHeights[band];
    const float = band === "low" ? 26 : band === "mid" ? 46 : 66;
    s.obstacles.push({ type: "ptero", band, x, width: 40, height: h, y: GROUND_Y - float - h });
  }
}

export function tick(
  state: DinoState,
  input: DinoInput,
  dt: number,
): { state: DinoState; events: GameEvent[] } {
  if (state.gameOver) return { state, events: [] };
  const s: DinoState = { ...state, obstacles: state.obstacles.map((o) => ({ ...o })) };
  const events: GameEvent[] = [];

  s.speed = Math.min(MAX_SPEED, BASE_SPEED + (s.distance / 1000) * SPEED_RAMP * 1000);
  const step = s.speed * dt;
  s.distance += step;

  if (!s.nightEmitted && s.distance > 700) {
    s.night = true;
    s.nightEmitted = true;
    events.push({ type: "night" });
  }

  const before = Math.floor(s.score);
  s.score += step * 0.08;
  if (Math.floor(s.score) > before) events.push({ type: "score" });

  const onGround = s.alt <= 0;
  if (onGround) {
    s.alt = 0;
    s.vy = 0;
    s.holdTime = 0;
    s.airborne = false;
    if (input.jump && !s.jumpPressed) {
      s.vy = JUMP_V;
      s.alt = 1;
      s.holdTime = 0;
      s.airborne = true;
    }
  } else {
    s.airborne = true;
    if (input.jump && s.vy > 0 && s.holdTime < MAX_HOLD) {
      s.holdTime += dt;
    } else {
      s.vy -= GRAVITY * dt;
    }
    s.alt += s.vy * dt;
    if (s.alt <= 0) {
      s.alt = 0;
      s.airborne = false;
    }
  }
  s.jumpPressed = input.jump;
  s.ducked = input.duck && onGround;

  for (const o of s.obstacles) o.x -= step;
  s.obstacles = s.obstacles.filter((o) => o.x + o.width > 0);

  const gap = Math.max(260, 140 + s.speed * 0.25);
  if (s.distance - s.lastSpawnDistance >= gap) spawnNext(s);

  const dinoTop = GROUND_Y - (s.ducked ? DUCK_H : STAND_H) - s.alt;
  const dinoH = s.ducked ? DUCK_H : STAND_H;
  const dinoRect = { x: 66, y: dinoTop, width: 20, height: dinoH };
  for (const o of s.obstacles) {
    const overlap =
      dinoRect.x < o.x + o.width &&
      o.x < dinoRect.x + dinoRect.width &&
      dinoRect.y < o.y + o.height &&
      o.y < dinoRect.y + dinoRect.height;
    if (overlap) {
      s.alive = false;
      s.gameOver = true;
      events.push({ type: "collision" });
      break;
    }
  }

  return { state: s, events };
}

export function scoreOf(state: DinoState): number {
  return Math.floor(state.score);
}

export function isNight(state: DinoState): boolean {
  return state.night;
}

export function obstaclesOf(state: DinoState): ObstacleView[] {
  return state.obstacles;
}

export function airborne(state: DinoState): boolean {
  return state.airborne;
}

export function velocityY(state: DinoState): number {
  return state.vy;
}

export function dinoHitbox(state: DinoState): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const dinoTop = GROUND_Y - (state.ducked ? DUCK_H : STAND_H) - Math.max(0, state.alt);
  const dinoH = state.ducked ? DUCK_H : STAND_H;
  return { x: 66, y: dinoTop, width: 20, height: dinoH };
}
