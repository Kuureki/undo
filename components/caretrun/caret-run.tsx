"use client";

import { useEffect, useRef } from "react";

const CSS = `
:root{--bg:#1c1c1c;--surface:#242424;--muted:#4a4a4a;--dim:#7c7a70;--accent:#dfd7af;--text:#f0ede4}
:root[data-theme=paper]{--bg:#eeebe2;--surface:#e2ded2;--muted:#b9b4a5;--dim:#6d695e;--accent:#7a5c12;--text:#2b2a26}
:root[data-theme=moss]{--bg:#1b211d;--surface:#232b26;--muted:#47554c;--dim:#80917f;--accent:#a8cf8e;--text:#e8efe4}
.wrap{width:100%;max-width:1600px;padding:24px 24px 16px;display:flex;flex-direction:column;min-height:100vh}
header{display:flex;align-items:center;gap:12px}
.logo{font:32px var(--font-lexend-deca),sans-serif;color:var(--text)}.logo b{color:var(--accent);font-weight:400}
nav{display:flex;flex-wrap:wrap;justify-content:center;gap:16px;margin-top:40px}
.group{background:var(--surface);border-radius:10px;padding:6px 10px;display:flex;flex-wrap:wrap;gap:4px}
.fade{transition:opacity .3s}.playing .fade{opacity:.18}
main{flex:1;display:flex;flex-direction:column;justify-content:center;padding:16px 0}
.hud{display:flex;justify-content:space-between;align-items:flex-end;font-size:32px;color:var(--accent);min-height:44px}
.hud small{font-size:14px;color:var(--dim)}
canvas{display:block;width:100%;height:240px;touch-action:none;cursor:pointer}
.msg{text-align:center;min-height:96px;margin-top:20px;line-height:1.6}
.msg strong{display:block;font-size:40px;font-weight:500;color:var(--accent)}
.touch{display:none;justify-content:center;gap:12px}.touch button{background:var(--surface);padding:16px 40px;user-select:none;touch-action:none}
@media (pointer:coarse){.touch{display:flex}.keys{display:none}}
.keys{text-align:center;line-height:2.2}kbd{font:11px var(--font-roboto-mono),monospace;background:var(--muted);color:var(--bg);padding:2px 6px;border-radius:3px}
footer{display:flex;justify-content:flex-end;gap:4px;margin-top:24px}
button{font:inherit;color:var(--dim);background:none;border:0;cursor:pointer;padding:6px 10px;border-radius:6px}
button:hover{color:var(--text)}button[aria-pressed=true]{color:var(--accent)}
button:focus-visible{outline:2px solid var(--accent)}
body{background:var(--bg);color:var(--dim);font:14px var(--font-roboto-mono),ui-monospace,monospace;min-height:100vh;display:flex;justify-content:center}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;

export default function CaretRun() {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const bestRef = useRef<HTMLSpanElement>(null);
  const msgRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = cvRef.current;
    const clock = clockRef.current;
    const best = bestRef.current;
    const msg = msgRef.current;
    const wrap = wrapRef.current;
    if (!cv || !clock || !best || !msg || !wrap) return;
    const g = cv!.getContext("2d");
    if (!g) return;
    const H = 240,
      FLOOR = 200,
      X = 60;
    let cfg: any = { ducks: true, fast: false, mode: "time", secs: 30, theme: "alduin" };
    let bests: Record<string, number> = {};
    try {
      Object.assign(cfg, JSON.parse(localStorage.getItem("caretrun.cfg") || "{}"));
      bests = JSON.parse(localStorage.getItem("caretrun.best") || "{}") || {};
    } catch {}
    const save = () => {
      try {
        localStorage.setItem("caretrun.cfg", JSON.stringify(cfg));
        localStorage.setItem("caretrun.best", JSON.stringify(bests));
      } catch {}
    };
    const key = () =>
      [cfg.mode, cfg.mode === "time" ? cfg.secs : "", cfg.ducks, cfg.fast].join("|");
    let W = 800;
    let s: any;
    let col: Record<string, string> = {};
    let down = false;
    function colors() {
      const c = getComputedStyle(document.documentElement);
      for (const n of ["bg", "surface", "muted", "dim", "accent", "text"])
        col[n] = c.getPropertyValue("--" + n).trim();
    }
    function resize() {
      const r = devicePixelRatio || 1;
      W = cv!.clientWidth;
      cv!.width = W * r;
      cv!.height = H * r;
      g!.setTransform(r, 0, 0, r, 0, 0);
      draw();
    }
    function say(h: string) {
      msg!.innerHTML = h;
    }
    function hud() {
      clock!.textContent =
        cfg.mode === "time"
          ? String(Math.max(0, Math.ceil(cfg.secs - s.t)))
          : String(Math.floor(s.dist / 10));
      best!.textContent = bests[key()] ? "best " + bests[key()] : "";
    }
    function reset() {
      s = { state: "ready", y: 0, vy: 0, t: 0, dist: 0, obs: [], next: 120, why: "" };
      hud();
      say("<span>press space or tap to start</span>");
      document.body.classList.remove("playing");
      draw();
    }
    function start() {
      s.state = "run";
      say("");
      document.body.classList.add("playing");
    }
    function end(why: string) {
      s.state = "over";
      document.body.classList.remove("playing");
      const score = Math.floor(s.dist / 10);
      const pb = score > (bests[key()] || 0);
      if (pb) {
        bests[key()] = score;
        save();
      }
      hud();
      say(
        `<strong>${score}</strong>${why} &middot; ${s.t.toFixed(1)}s${pb ? " &middot; new best" : ""}<br><button id="again">&#8635; restart</button>`,
      );
      const again = document.getElementById("again") as HTMLButtonElement | null;
      if (again) again.addEventListener("click", () => reset());
      s.overAt = performance.now();
    }
    function jump() {
      if (s.state === "ready") start();
      else if (s.state === "paused") {
        s.state = "run";
        say("");
        document.body.classList.add("playing");
        return;
      } else if (s.state === "over") {
        if (performance.now() - s.overAt > 500) reset();
        return;
      }
      if (s.y === 0) s.vy = 760;
    }
    function release() {
      if (s.vy > 420) s.vy = 420;
    }
    function pause() {
      if (s.state === "run") {
        s.state = "paused";
        down = false;
        say("paused &middot; space to resume");
        document.body.classList.remove("playing");
      }
    }
    function spawn(speed: number) {
      const fly = cfg.ducks && s.dist > 1500 && Math.random() < 0.25;
      if (fly) s.obs.push({ x: W + 20, w: 52, h: 30, lift: 36, ch: "~" });
      else {
        const set: Array<[string, number, number]> = [
          ["{", 30, 40],
          ["#", 34, 34],
          [";", 26, 54],
          ["&&", 56, 36],
          ["[ ]", 66, 44],
          ["}", 30, 56],
        ];
        const [ch, w, h] = set[(Math.random() * set.length) | 0];
        s.obs.push({ x: W + 20, w, h, lift: 0, ch });
      }
      s.next = speed * (0.75 + Math.random() * 0.7);
    }
    function step(dt: number) {
      const base = cfg.fast ? 520 : 380;
      const speed = Math.min(base + s.t * 7, base + 380);
      s.t += dt;
      s.dist += speed * dt;
      s.next -= speed * dt;
      if (s.next <= 0) spawn(speed);
      if (s.y > 0 || s.vy > 0) {
        s.vy -= (down ? 5200 : 2600) * dt;
        s.y += s.vy * dt;
        if (s.y <= 0) {
          s.y = 0;
          s.vy = 0;
        }
      }
      const ph = down && s.y === 0 ? 28 : 52,
        pw = 16;
      for (const o of s.obs) {
        o.x -= speed * dt;
        if (
          X + pw - 2 > o.x + 3 &&
          X + 2 < o.x + o.w - 3 &&
          s.y + ph - 3 > o.lift &&
          s.y < o.lift + o.h - 3
        )
          return end("hit " + o.ch);
      }
      s.obs = s.obs.filter((o: any) => o.x + o.w > -10);
      hud();
      if (cfg.mode === "time" && s.t >= cfg.secs) {
        s.t = cfg.secs;
        end("time up");
      }
    }
    function box(x: number, y: number, w: number, h: number, r: number) {
      g!.beginPath();
      const rr = (g as any).roundRect;
      if (typeof rr === "function") rr.call(g, x, y, w, h, r);
      else g!.rect(x, y, w, h);
      g!.fill();
    }
    function draw() {
      if (!s) return;
      g!.clearRect(0, 0, W, H);
      g!.fillStyle = col.muted;
      g!.fillRect(0, FLOOR, W, 2);
      for (let x = -(s.dist % 48); x < W; x += 48) g!.fillRect(x, FLOOR + 10, 14, 2);
      g!.font = '500 20px "Roboto Mono",monospace';
      g!.textAlign = "center";
      g!.textBaseline = "middle";
      for (const o of s.obs) {
        const top = FLOOR - o.lift - o.h;
        g!.fillStyle = col.muted;
        box(o.x, top, o.w, o.h, 6);
        g!.fillStyle = col.surface;
        box(o.x + 3, top + 2, o.w - 6, o.h - 8, 4);
        g!.fillStyle = col.text;
        g!.fillText(o.ch, o.x + o.w / 2, top + o.h / 2 - 2);
      }
      const duck = down && s.y === 0,
        h = duck ? 28 : 52,
        top = FLOOR - s.y - h;
      g!.fillStyle = col.accent;
      if (duck) {
        box(X - 6, top, 30, h - 8, 4);
      } else box(X + 2, top, 12, h - 8, 3);
      const leg = s.state === "run" && s.y === 0 ? Math.floor(s.dist / 28) % 2 : 0;
      box(X, FLOOR - s.y - 9, 5, leg ? 5 : 9, 2);
      box(X + 11, FLOOR - s.y - 9, 5, leg ? 9 : s.state === "run" && s.y === 0 ? 5 : 9, 2);
    }
    let last = 0;
    let raf = 0;
    function loop(t: number) {
      const dt = Math.min((t - last) / 1000, 0.033);
      last = t;
      if (s.state === "run") step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    }
    function paint() {
      document.documentElement.dataset.theme = cfg.theme;
      colors();
      wrap!.querySelectorAll("[data-k]").forEach((b) => {
        const el = b as HTMLElement;
        const k = el.dataset.k as string;
        const v = el.dataset.v;
        el.setAttribute("aria-pressed", String(v ? String(cfg[k]) === v : cfg[k]));
      });
      wrap!.querySelectorAll("[data-theme-set]").forEach((b) => {
        const el = b as HTMLElement;
        el.setAttribute("aria-pressed", String(el.dataset.themeSet === cfg.theme));
      });
      const durations = wrap!.querySelector("#durations") as HTMLElement;
      durations.style.display = cfg.mode === "time" ? "" : "none";
    }
    wrap!.querySelectorAll("[data-k]").forEach((b) => {
      const el = b as HTMLElement;
      el.addEventListener("click", (e) => {
        const k = el.dataset.k as string;
        const v = el.dataset.v;
        (cfg as any)[k] = v ? (k === "secs" ? Number(v) : v) : !cfg[k];
        save();
        paint();
        reset();
        if ((e as MouseEvent).detail) el.blur();
      });
    });
    wrap!.querySelectorAll("[data-theme-set]").forEach((b) => {
      const el = b as HTMLElement;
      el.addEventListener("click", (e) => {
        cfg.theme = el.dataset.themeSet;
        save();
        paint();
        draw();
        if ((e as MouseEvent).detail) el.blur();
      });
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.target as HTMLElement).tagName === "BUTTON" &&
        (e.code === "Space" || e.code === "Enter")
      )
        return;
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
        e.preventDefault();
        if (!e.repeat) jump();
      } else if (["ArrowDown", "KeyS"].includes(e.code)) {
        e.preventDefault();
        down = true;
      } else if (e.code === "Enter") reset();
      else if (e.code === "Escape") pause();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) release();
      if (["ArrowDown", "KeyS"].includes(e.code)) down = false;
    };
    addEventListener("keydown", onKeyDown);
    addEventListener("keyup", onKeyUp);
    const tJump = document.getElementById("tJump");
    const tDuck = document.getElementById("tDuck");
    const onPointerDownJump = (e: PointerEvent) => {
      e.preventDefault();
      jump();
    };
    const onPointerUpJump = () => release();
    cv!.addEventListener("pointerdown", onPointerDownJump);
    cv!.addEventListener("pointerup", onPointerUpJump);
    cv!.addEventListener("pointercancel", onPointerUpJump);
    if (tJump) {
      tJump.addEventListener("pointerdown", onPointerDownJump);
      tJump.addEventListener("pointerup", onPointerUpJump);
      tJump.addEventListener("pointercancel", onPointerUpJump);
    }
    if (tDuck) {
      tDuck.addEventListener("pointerdown", (e: PointerEvent) => {
        e.preventDefault();
        down = true;
      });
      tDuck.addEventListener("pointerup", () => {
        down = false;
      });
      tDuck.addEventListener("pointercancel", () => {
        down = false;
      });
      tDuck.addEventListener("pointerleave", () => {
        down = false;
      });
    }
    const onBlur = () => {
      down = false;
      pause();
    };
    addEventListener("blur", onBlur);
    const onVisibility = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", onVisibility);
    paint();
    s = { state: "ready", y: 0, vy: 0, t: 0, dist: 0, obs: [] };
    resize();
    reset();
    addEventListener("resize", resize);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("keydown", onKeyDown);
      removeEventListener("keyup", onKeyUp);
      removeEventListener("blur", onBlur);
      removeEventListener("resize", resize);
      cv!.removeEventListener("pointerdown", onPointerDownJump);
      cv!.removeEventListener("pointerup", onPointerUpJump);
      cv!.removeEventListener("pointercancel", onPointerUpJump);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="wrap" ref={wrapRef}>
      <style>{CSS}</style>
      <header className="fade">
        <div className="logo">
          did.undo<b>.it</b>
        </div>
      </header>
      <nav className="fade" aria-label="Game settings">
        <div className="group">
          <button className="cursor-pointer select-none" data-k="ducks">
            ~ flyers
          </button>
          <button className="cursor-pointer select-none" data-k="fast">
            &raquo; fast
          </button>
        </div>
        <div className="group">
          <button className="cursor-pointer select-none" data-k="mode" data-v="endless">
            endless
          </button>
          <button className="cursor-pointer select-none" data-k="mode" data-v="time">
            time
          </button>
        </div>
        <div className="group" id="durations">
          <button className="cursor-pointer select-none" data-k="secs" data-v="15">
            15
          </button>
          <button className="cursor-pointer select-none" data-k="secs" data-v="30">
            30
          </button>
          <button className="cursor-pointer select-none" data-k="secs" data-v="60">
            60
          </button>
          <button className="cursor-pointer select-none" data-k="secs" data-v="120">
            120
          </button>
        </div>
      </nav>
      <main>
        <div className="hud">
          <span id="clock" ref={clockRef}></span>
          <small id="best" ref={bestRef}></small>
        </div>
        <canvas
          id="c"
          ref={cvRef}
          role="img"
          aria-label="Runner game. Space to jump, down arrow to duck."
        ></canvas>
        <div className="msg" id="msg" ref={msgRef} aria-live="polite"></div>
        <div className="touch">
          <button id="tDuck" className="cursor-pointer select-none">
            duck
          </button>
          <button id="tJump" className="cursor-pointer select-none">
            jump
          </button>
        </div>
      </main>
      <div className="keys fade">
        <kbd>space</kbd> / <kbd>&uarr;</kbd> jump &nbsp; <kbd>&darr;</kbd> duck
        <br />
        <kbd>enter</kbd> restart &nbsp; <kbd>esc</kbd> pause
      </div>
      <footer className="fade" aria-label="Theme">
        <button className="cursor-pointer select-none" data-theme-set="alduin">
          alduin
        </button>
        <button className="cursor-pointer select-none" data-theme-set="paper">
          paper
        </button>
        <button className="cursor-pointer select-none" data-theme-set="moss">
          moss
        </button>
      </footer>
    </div>
  );
}
