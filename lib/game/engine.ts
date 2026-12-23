import { beep } from "../audio";
import { CARET_X, GROUND_OBS, JUMP_BUFFER_MS, LOGICAL_W, OVER_LOCKOUT_MS } from "./constants";
import type { GameEvent, Obstacle, Phase, RunConfig, RunSummary, Sample } from "./types";

export class Runner {
  phase: Phase = "ready";
  y = 0;
  vy = 0;
  t = 0;
  dist = 0;
  speed = 380;
  peakSpeed = 380;
  cleared = 0;
  closeCalls = 0;
  bonusPts = 0;
  airTime = 0;
  obs: Obstacle[] = [];
  nextGap = 140;
  overAt = 0;
  hitObs: Obstacle | null = null;
  shake = 0;
  samples: Sample[] = [];
  lastSampleT = 0;
  events: GameEvent[] = [];
  downHeld = false;
  version = 0;
  cfg: RunConfig;

  private onEndHandler?: (summary: RunSummary) => void;
  private jumpBufferedAt = 0;
  private listeners = new Set<() => void>();

  constructor(cfg: RunConfig) {
    this.cfg = cfg;
  }

  setOnEnd(handler: ((summary: RunSummary) => void) | null): void {
    this.onEndHandler = handler ?? undefined;
  }

  configure(cfg: RunConfig): void {
    const prev = this.cfg;
    this.cfg = cfg;
    const runChanged =
      prev.ducks !== cfg.ducks ||
      prev.fast !== cfg.fast ||
      prev.mode !== cfg.mode ||
      prev.secs !== cfg.secs;
    if (runChanged) this.reset();
    else this.notify();
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private notify(): void {
    this.version += 1;
    for (const listener of this.listeners) listener();
  }

  reset(): void {
    this.phase = "ready";
    this.y = 0;
    this.vy = 0;
    this.t = 0;
    this.dist = 0;
    this.speed = this.cfg.fast ? 520 : 380;
    this.peakSpeed = this.speed;
    this.cleared = 0;
    this.closeCalls = 0;
    this.bonusPts = 0;
    this.airTime = 0;
    this.obs = [];
    this.nextGap = 130;
    this.hitObs = null;
    this.shake = 0;
    this.samples = [{ t: 0, speed: this.speed }];
    this.lastSampleT = 0;
    this.events = [];
    this.downHeld = false;
    this.jumpBufferedAt = 0;
    this.notify();
  }

  start(): void {
    this.phase = "run";
    this.notify();
  }

  pause(): void {
    if (this.phase !== "run") return;
    this.phase = "paused";
    this.downHeld = false;
    this.notify();
  }

  resume(): void {
    if (this.phase !== "paused") return;
    this.phase = "run";
    this.notify();
  }

  computeScore(): number {
    return Math.floor(this.dist / 18) + this.bonusPts;
  }

  private executeJump(): void {
    this.vy = 760;
    this.jumpBufferedAt = 0;
    this.events.push({ t: this.t, type: "jump" });
    if (this.cfg.sound) beep(420, 0.055, "triangle", 0.04);
  }

  requestJump(): void {
    if (this.phase === "ready") {
      this.start();
      this.executeJump();
      return;
    }
    if (this.phase === "paused") {
      this.resume();
      return;
    }
    if (this.phase === "over") {
      if (performance.now() - this.overAt > OVER_LOCKOUT_MS) {
        this.reset();
        this.start();
        this.executeJump();
      }
      return;
    }
    if (this.y === 0) {
      this.executeJump();
    } else {
      this.jumpBufferedAt = performance.now();
    }
  }

  releaseJump(): void {
    if (this.vy > 420) this.vy = 420;
  }

  setDuck(active: boolean): void {
    if (active && !this.downHeld && this.phase === "run") {
      this.events.push({ t: this.t, type: "duck" });
    }
    this.downHeld = active;
  }

  private spawnObstacle(): void {
    const canFly = this.cfg.ducks && this.dist > 1100 && Math.random() < 0.28;
    if (canFly) {
      this.obs.push({
        x: LOGICAL_W + 24,
        w: 52,
        h: 30,
        lift: 36,
        ch: "~",
        fly: true,
        phase: Math.random() * Math.PI * 2,
        cleared: false,
        minGap: 999,
      });
    } else {
      const [ch, w, h] = GROUND_OBS[(Math.random() * GROUND_OBS.length) | 0];
      this.obs.push({
        x: LOGICAL_W + 24,
        w,
        h,
        lift: 0,
        ch,
        fly: false,
        phase: 0,
        cleared: false,
        minGap: 999,
      });
    }
    this.nextGap = this.speed * (0.72 + Math.random() * 0.66);
  }

  tick(dt: number): void {
    let stepDt = dt;
    let hitTimeCap = false;
    if (this.cfg.mode === "time" && this.t + stepDt >= this.cfg.secs) {
      stepDt = Math.max(0, this.cfg.secs - this.t);
      hitTimeCap = true;
    }
    const base = this.cfg.fast ? 520 : 380;
    this.speed = Math.min(base + this.t * 7.5, base + 400);
    if (this.speed > this.peakSpeed) this.peakSpeed = this.speed;
    this.t += stepDt;
    this.dist += this.speed * stepDt;
    this.nextGap -= this.speed * stepDt;
    if (this.t - this.lastSampleT >= 0.35) {
      this.lastSampleT = this.t;
      this.samples.push({ t: this.t, speed: this.speed });
    }
    if (this.nextGap <= 0 && !hitTimeCap) this.spawnObstacle();
    if (this.y > 0 || this.vy > 0) {
      this.airTime += stepDt;
      this.vy -= (this.downHeld ? 5300 : 2600) * stepDt;
      this.y += this.vy * stepDt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        if (this.jumpBufferedAt && performance.now() - this.jumpBufferedAt <= JUMP_BUFFER_MS) {
          this.executeJump();
        }
      }
    }
    const isDuck = this.downHeld && this.y === 0;
    const pLeft = isDuck ? CARET_X - 4 : CARET_X + 2;
    const pRight = isDuck ? CARET_X + 22 : CARET_X + 14;
    const pHeight = isDuck ? 26 : 50;
    for (const o of this.obs) {
      o.x -= this.speed * stepDt;
      const bob = o.fly ? Math.sin(this.t * 6 + o.phase) * 3 : 0;
      const oLift = o.lift + bob;
      if (pRight > o.x && pLeft < o.x + o.w) {
        const vGap = o.fly ? oLift - (this.y + pHeight) : this.y - (oLift + o.h);
        if (vGap >= 0 && vGap < o.minGap) o.minGap = vGap;
      }
      if (
        pRight > o.x + 3 &&
        pLeft < o.x + o.w - 3 &&
        this.y + pHeight - 2 > oLift + 2 &&
        this.y + 2 < oLift + o.h - 2
      ) {
        this.endGame(`hit ${o.ch}`, o);
        return;
      }
      if (!o.cleared && o.x + o.w < pLeft) {
        o.cleared = true;
        this.cleared += 1;
        const pts = (o.fly ? 35 : 25) + (this.cfg.fast ? 10 : 0);
        this.bonusPts += pts;
        if (o.minGap <= 16) {
          this.closeCalls += 1;
          this.bonusPts += 15;
          this.events.push({ t: this.t, type: "close" });
        }
      }
    }
    this.obs = this.obs.filter((o) => o.x + o.w > -24);
    this.notify();
    if (hitTimeCap) {
      this.t = this.cfg.secs;
      this.endGame("time up", null);
    }
  }

  decayShake(): boolean {
    this.shake *= 0.82;
    if (this.shake < 0.25) {
      this.shake = 0;
      return true;
    }
    return false;
  }

  private endGame(reason: string, hitObstacle: Obstacle | null): void {
    this.phase = "over";
    this.overAt = performance.now();
    this.hitObs = hitObstacle;
    this.downHeld = false;
    this.samples.push({ t: this.t, speed: this.speed });
    if (hitObstacle) {
      this.shake = 7;
      if (this.cfg.sound) beep(150, 0.14, "sawtooth", 0.05);
    } else if (this.cfg.sound) {
      beep(660, 0.08, "triangle", 0.05);
      setTimeout(() => beep(880, 0.12, "triangle", 0.05), 85);
    }
    const summary: RunSummary = {
      score: this.computeScore(),
      reason,
      hit: Boolean(hitObstacle),
      cleared: this.cleared,
      time: this.t,
      peakSpeed: this.peakSpeed,
      airPct: this.t > 0 ? Math.round((this.airTime / this.t) * 100) : 0,
      closeCalls: this.closeCalls,
      samples: this.samples.slice(),
      events: this.events.slice(),
    };
    this.onEndHandler?.(summary);
    this.notify();
  }
}
