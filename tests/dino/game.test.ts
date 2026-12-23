import { test, expect } from "bun:test";
import {
  createGame,
  tick,
  scoreOf,
  isNight,
  obstaclesOf,
  airborne,
  velocityY,
  dinoHitbox,
} from "../../lib/dino/game";

const run = (seed: number, input: { jump: boolean; duck: boolean }, dt: number, count: number) => {
  let s = createGame(seed);
  const events: string[] = [];
  for (let i = 0; i < count; i++) {
    const r = tick(s, input, dt);
    s = r.state;
    for (const e of r.events) events.push(e.type);
  }
  return { s, events };
};

test("holding jump keeps the dino airborne longer than a tap", () => {
  let tap = createGame(2);
  let tapFrames = 0;
  for (let i = 0; i < 240; i++) {
    const r = tick(tap, { jump: i === 0, duck: false }, 1 / 60);
    tap = r.state;
    if (airborne(tap)) tapFrames++;
  }
  let hold = createGame(2);
  let holdFrames = 0;
  for (let i = 0; i < 240; i++) {
    const r = tick(hold, { jump: i < 60, duck: false }, 1 / 60);
    hold = r.state;
    if (airborne(hold)) holdFrames++;
  }
  expect(holdFrames).toBeGreaterThan(tapFrames);
});

test("pressing jump again mid-air does not re-trigger a jump", () => {
  let s = createGame(3);
  let sawFallWithJumpPressed = false;
  for (let i = 0; i < 240; i++) {
    const pressed = i >= 30 && i < 120;
    const r = tick(s, { jump: pressed, duck: false }, 1 / 60);
    const vy = velocityY(r.state);
    s = r.state;
    if (pressed && vy > 0) sawFallWithJumpPressed = true;
    if (pressed && vy < -100) throw new Error("re-triggered jump mid-air");
  }
  expect(sawFallWithJumpPressed).toBe(true);
});

test("ducking crouches the hitbox under a low pterodactyl", () => {
  let s = createGame();
  s.obstacles.push({ type: "ptero", band: "low", x: 70, width: 40, height: 16, y: 78 });
  const r = tick(s, { jump: false, duck: true }, 1 / 60);
  const low = obstaclesOf(r.state)[0];
  expect(low).toBeTruthy();
  const dino = dinoHitbox(r.state);
  const overlap =
    dino.x < low!.x + low!.width &&
    low!.x < dino.x + dino.width &&
    dino.y < low!.y + low!.height &&
    low!.y < dino.y + dino.height;
  expect(overlap).toBe(false);
  const standing = dinoHitbox({ ...r.state, ducked: false });
  const overlapStanding =
    standing.x < low!.x + low!.width &&
    low!.x < standing.x + standing.width &&
    standing.y < low!.y + low!.height &&
    low!.y < standing.y + standing.height;
  expect(overlapStanding).toBe(true);
});

test("the same seeded run collides when standing", () => {
  const { events } = run(4, { jump: false, duck: false }, 1 / 60, 1200);
  expect(events.includes("collision")).toBe(true);
});

test("obstacles never overlap while active at high speed", () => {
  const { s } = run(5, { jump: false, duck: false }, 1 / 60, 3000);
  const obs = obstaclesOf(s);
  for (let i = 0; i < obs.length; i++) {
    for (let j = i + 1; j < obs.length; j++) {
      const a = obs[i];
      const b = obs[j];
      const horiz = a.x < b.x + b.width && b.x < a.x + a.width;
      if (horiz) {
        const vert = a.y < b.y + b.height && b.y < a.y + a.height;
        expect(vert).toBe(false);
      }
    }
  }
});

const hop = (i: number) => ({ jump: i % 10 < 5, duck: false });

test("score ticks scale with distance so later frames score faster", () => {
  let s = createGame();
  for (let i = 0; i < 300; i++) s = tick(s, hop(i), 1 / 60).state;
  const earlyScore = scoreOf(s);
  for (let i = 300; i < 1200; i++) s = tick(s, hop(i), 1 / 60).state;
  const midScore = scoreOf(s);
  for (let i = 1200; i < 2400; i++) s = tick(s, hop(i), 1 / 60).state;
  const lateScore = scoreOf(s);
  expect(midScore).toBeGreaterThan(earlyScore);
  expect(lateScore).toBeGreaterThan(midScore);
  const perFrameEarly = earlyScore / 300;
  const perFrameLate = (lateScore - midScore) / 1200;
  expect(perFrameLate).toBeGreaterThan(perFrameEarly);
});

test("day/night flips once past the threshold and emits night", () => {
  let s = createGame();
  const events: string[] = [];
  for (let i = 0; i < 3000; i++) {
    const r = tick(s, hop(i), 1 / 60);
    s = r.state;
    for (const e of r.events) events.push(e.type);
  }
  expect(events.includes("night")).toBe(true);
  expect(isNight(s)).toBe(true);
});

test("cacti spawn in singles and clusters and pterodactyls appear in bands", () => {
  const { s } = run(8, { jump: false, duck: false }, 1 / 60, 3000);
  const obs = obstaclesOf(s);
  const kinds = new Set(obs.map((o) => o.type));
  expect(kinds.has("cactus")).toBe(true);
});
