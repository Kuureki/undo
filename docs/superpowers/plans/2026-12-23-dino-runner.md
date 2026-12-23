# Dino Online Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the online Chrome-dino runner website: canvas game on the homepage with a custom-theme picker, keyboard-first throughout, on the existing Next.js scaffold, all gates green.

**Architecture:** One homepage route renders a client component that owns a `<canvas>` game surface plus a DOM shell (start overlay, score, theme picker, pause/game-over overlays). Game colors come from CSS custom properties per theme read via `getComputedStyle`; day/night swaps the same tokens mid-run. Pure game logic (spawn, collision, score) lives in `lib/dino/game.ts` so it is testable with `bun test`; rendering stays visual and is verified by running the dev server and the gate commands.

**Tech Stack:** Next.js 16.5.3 App Router, TypeScript 7.1.2, Tailwind v4, bun only (no new dependencies), canvas 2d, oxfmt/oxlint/systomic/stylelint gates.

**Spec:** `docs/superpowers/specs/2026-12-23-dino-runner-design.md` (committed; settlements included). The plan argues from the spec.

## Global Constraints

- bun only; no new runtime or dev dependencies (`bun add` nothing).
- Game on homepage `/`; demo page content replaced; scaffold structure, Geist fonts, `globals.css` `@theme inline` stay.
- Keyboard-first: Space/↑ tap short hop, hold long jump; ↓ duck; Space restarts after game over; Esc toggles pause (Resume button focused inside overlay, Enter/Space activates, Esc unpauses); theme picker arrows/Enter/Esc; visible focus rings (`:focus-visible`) on every interactive control; no mouse-only interaction.
- Chrome-feel clone: cacti singles/clusters, pterodactyls low/mid/high duck-or-jump bands, speed scales with survival, day/night shift mid-run in every theme via `--game-*-day`/`--game-*-night` token pairs re-read by canvas, score ticks scale with distance, instant restart, minimal shapes.
- Themes: premade set Chrome default / night / CRT green / paper as CSS custom properties under `[data-theme="…"]` on `<html>`, set before first paint by an inline script in `layout.tsx` reading localStorage; fallback default theme; picker persists choice.
- Every game color is a CSS custom property per theme (`--game-ground`, `--game-dino`, …) read via `getComputedStyle`; canvas and component code never hardcode game colors; DOM chrome uses semantic tokens (`bg-surface`, `text-ink`, …) mapped per theme; token definitions exempt from lint rules, usage is not.
- Gates: `bun run format:check` clean, `bun run lint` 0 errors (oxlint correctness+suspicious, systomic presets, `react/react-in-jsx-scope` off), `bun run lint:styles` clean, `bun run build` passing (TypeScript 7 CLI checker included).
- localStorage: best score + chosen theme; reset affordance keyboard-reachable.
- Frequent commits; commit by path where unrelated work is dirty.

## Review Focus

Inputs and failure modes the spec implies but no task's tests exercise:

1. **Keyboard repeat / held keys:** holding ↓ or Space across frames must duck/jump continuously, and releasing mid-air must not re-trigger; a person holding Space to restart spams no double-jump.
2. **Rapid theme switch mid-run:** switching themes while playing (or paused) must re-read palette before next frame; a stale palette mid-run breaks the game visually without any error.
3. **localStorage empty/corrupt:** missing, `null`, or garbage theme/score values must fall back to defaults, not throw or flash; reset affordance must clear both.
4. **Blur while playing:** tab switch / Cmd-Tab must pause or freeze scoring so an away player does not return to a dead run; Esc during game over must not reopen pause.
5. **Extreme speeds late game:** obstacle spawn gaps must never spawn overlapping hitboxes at max speed (no unavoidable death); collision must not trigger on ground contact during duck under pterodactyl bands.

Each line gets its test in the owning task's steps.

---

### Task 1: Theme foundations and chrome wiring

**Files:**

- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx` (metadata only: title/description for the site)

**Interfaces:**

- Consumes: scaffold `globals.css` `@theme inline`, Geist classes on `<html>`
- Produces: `[data-theme="chrome"|"night"|"crt"|"paper"]` var sets consumed by Task 2 (picker) and Task 4 (canvas palette); inline script contract: read localStorage key `dino-theme`, set `data-theme` on `<html>` before paint, default `chrome`

- [ ] **Step 1:** Rewrite `app/globals.css`: keep `@import "tailwindcss"` and `@theme inline` (semantic `--color-background`/`--color-foreground` mapped to theme vars), drop the `prefers-color-scheme` block, define `:root` (Chrome default theme: light sky ground day palette) and `[data-theme="night"]`, `[data-theme="crt"]`, `[data-theme="paper"]` overriding `--game-*` day/night pairs and semantic chrome tokens; `body` background/color from theme tokens. Four themes × day/night pairs for every game token listed in the spec settlement (`--game-ground`, `--game-dino`, clouds, obstacles, feedback).
- [ ] **Step 2:** Add the inline script as the first child of `<body>`… per settlement: read `localStorage.getItem("dino-theme")`, `document.documentElement.setAttribute("data-theme", valid ?? "chrome")` before paint, in `app/layout.tsx` inside the existing html/body structure; keep Geist classes.
- [ ] **Step 3:** Update `app/page.tsx` metadata (title "Dino online", short description); page body renders Task 6's homepage component shell.
- [ ] **Step 4:** Run `bun run format:check && bun run lint && bun run lint:styles` — all clean, 0 errors.
- [ ] **Step 5:** Commit by path (`app/globals.css app/layout.tsx app/page.tsx`).

### Task 2: Theme picker (DOM, keyboard-first)

**Files:**

- Create: `components/dino-runner/theme-picker.tsx`
- Modify: `app/page.tsx` (render picker in shell)

**Interfaces:**

- Consumes: `[data-theme]` attribute contract from Task 1; localStorage key `dino-theme`
- Produces: picker with four options; arrow keys move, Enter applies+closes, Esc closes without change; focus lands with visible `:focus-visible` ring; current theme marked; also exposed as a small always-visible control in the shell header

- [ ] **Step 1:** Write the failing test `tests/dino/theme-store.test.ts`: pure `applyTheme(name)` exported from `components/dino-runner/theme-store.ts` validates name ∈ four themes, sets `data-theme`, writes localStorage, returns name; invalid name falls back to `chrome` without throwing (Review Focus 3).
- [ ] **Step 2:** Run `bun test tests/dino/theme-store.test.ts` — fails (module missing).
- [ ] **Step 3:** Implement `components/dino-runner/theme-store.ts` (validate, set attribute, persist, fallback) and `theme-picker.tsx` (listbox keyboard map: arrows wrap, Enter apply+close, Esc close, focus ring via `:focus-visible`, aria roles).
- [ ] **Step 4:** Run `bun test tests/dino/theme-store.test.ts` — passes; `bun run lint` clean.
- [ ] **Step 5:** Commit.

### Task 3: Game core logic (`lib/dino/game.ts`), test-first

**Files:**

- Create: `lib/dino/game.ts`
- Create: `tests/dino/game.test.ts`

**Interfaces:**

- Consumes: nothing from Tasks 1–2 (pure)
- Produces: `createGame()` → state; `tick(state, input, dt)` → new state + events; `input` = `{ jump: boolean, duck: boolean }` held-flags; events `"collision" | "score" | "night"`; exports `scoreOf(state)`, `isNight(state)`, `obstaclesOf(state)` for renderer; signature `tick(state: DinoState, input: DinoInput, dt: number): { state: DinoState; events: GameEvent[] }`

- [ ] **Step 1:** Write failing tests: spawn decisions produce cacti singles/clusters and pterodactyl bands low/mid/high with min gap respected; hold-jump longer airtime than tap; duck state crouches hitbox; collision true only on real overlap (Review Focus 5: max-speed gaps never overlap); score increments distance-scaled; day/night toggles at threshold emitting `night` event; Review Focus 1: held keys continuous, release mid-air no re-trigger; Review Focus 3 corrupt localStorage is Task 2's store, not here.
- [ ] **Step 2:** Run `bun test tests/dino/game.test.ts` — fails.
- [ ] **Step 3:** Implement `lib/dino/game.ts` pure state machine per signatures; speed curve values from spike feel (builder latitude per spec) but gap/band rules pinned by tests.
- [ ] **Step 4:** Run tests — pass; `bun run lint` clean.
- [ ] **Step 5:** Commit.

### Task 4: Canvas runner surface

**Files:**

- Create: `components/dino-runner/dino-game.tsx` (client component: canvas + shell wiring, rAF loop)
- Create: `components/dino-runner/render.ts` (pure draw helpers taking palette object + state)
- Modify: `app/page.tsx` homepage renders `<DinoGame/>`

**Interfaces:**

- Consumes: `lib/dino/game.ts` tick contract; `[data-theme]` + `--game-*` tokens; input flags from keyboard events
- Produces: canvas 600×150 logical px scaled; palette read via `getComputedStyle(document.documentElement)` for every `--game-*` on boot, theme switch (Task 2 attribute mutation → MutationObserver or re-read each rAF switch check) and day/night re-read mid-run per settlement; Review Focus 2 rapid switch mid-run covered by re-read-before-draw each frame when attribute changed

- [ ] **Step 1:** Implement shell: canvas element, rAF loop calling `tick` with dt clamped, draw via `render.ts` (ground scroll, dino walk cycle two poses, obstacles, clouds, score text DOM not canvas), palette from computed style; keydown/keyup Space/↑/↓ held flags; restart Space after game over; Esc pause toggle wiring to Task 5 overlay.
- [ ] **Step 2:** `bun run build` passes; lint clean.
- [ ] **Step 3:** Run dev server, open page, play through: jump/duck/restart/pause keys respond (manual, recorded for the final capture).
- [ ] **Step 4:** Commit.

### Task 5: Overlays, score, high score, reset

**Files:**

- Modify: `components/dino-runner/dino-game.tsx` (overlay states)
- Create: `components/dino-runner/score-store.ts` (localStorage best)

**Interfaces:**

- Consumes: game events `collision`, state `scoreOf`; localStorage keys `dino-best`, reset clears both stores
- Produces: start overlay (Space to run hint), game over overlay (score, best, Space restart, keyboard focus inside), pause overlay with focused Resume button (Enter/Space activates, Esc unpauses; Review Focus 4 blur pauses scoring, Esc during game over no-op)

- [ ] **Step 1:** Write failing tests for `score-store.ts` (best updates only when higher; corrupt value fallback 0; reset clears) under `bun test tests/dino/score-store.test.ts`.
- [ ] **Step 2:** Implement store + overlay focus management (`:focus-visible` rings, focus first button on open, return to canvas trigger on close); pause freezes tick via shell flag.
- [ ] **Step 3:** Tests pass; lint clean; `bun run build` passes.
- [ ] **Step 4:** Commit.

### Task 6: Homepage shell, gates, capture

**Files:**

- Modify: `app/page.tsx` full homepage: header row (title, theme picker trigger, best score), game area, footer hint line; demo markup deleted
- All gates

- [ ] **Step 1:** Assemble homepage shell; metadata already Task 1.
- [ ] **Step 2:** Run full gates: `bun run format:check`, `bun run lint`, `bun run lint:styles`, `bun test`, `bun run build` — all green, 0 errors, no warnings introduced (existing 25 demo warnings gone with demo page).
- [ ] **Step 3:** Dev-server playthrough of Review Focus lines 1–5 manually; record walkthrough with the capture skill and share.
- [ ] **Step 4:** Commit everything; report completion.
