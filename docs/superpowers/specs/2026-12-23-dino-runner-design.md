# Dino online — design

A fun website where people come play the Chrome dinosaur game — the T-Rex runner that normally only appears when Chrome has no internet — online, on purpose. Styled with custom themes, keyboard-first: no mouse required anywhere.

## Intent and why

The offline dino game is a beloved easter egg people only meet when something broke. This site makes it the destination: you visit, you play, you leave with a score to beat. The humor is in the inversion — the no-internet game, playable online — and the craft is in a faithful, fair runner plus a small set of custom themes, all operable from the keyboard.

## Goals

- Faithful Chrome dino runner clone, playable online in the browser. Space/↑ tap = short hop, hold = long jump; ↓ = duck. Cacti in singles and clusters; pterodactyls in low/mid/high height bands, duckable or jumpable. Speed scales up as you survive; day/night shift periodically; score ticks up while running; collision kills instantly; restart is instant.
- Minimal shapes and strong contrast so obstacles read at speed (Chrome's own readability is the feature).
- Custom themes: a premade set — Chrome default, night, CRT green, paper — switched by a picker. Each theme is CSS custom-property tokens under a theme class on `<body>`; semantic token names mapped per theme, so palette colors stay out of components (the systomic `prefer-semantic-colors` rule is warn here).
- Keyboard-first everywhere: game controls, restart, theme picker, menus. Visible focus rings on every interactive control (`focus-visible`, which systomic enforces as error). No interaction that exists only for a mouse.
- Score and best score persisted locally (localStorage), reset naturally by clearing it.
- The existing repo toolchain stays green: oxfmt format clean, oxlint + systomic 0 errors, `bun run build` passing.

## Non-goals

- No accounts, leaderboards, backend, or multiplayer — this is one page, one game.
- No touch controls initially; keyboard-first as asked. (Noting the limit; the request stands as keyboard-first.)
- No audio, no Chrome extension, no fake-offline packaging, no ads or monetization.
- No user-built theme editor in this pass; the premade set is the scope. An editor would be a new request through the gate.

## Anti-goals

- Not a Chrome Web Store toy; runs in any browser on the deployed Next.js page.
- Not a mouse-only or mouse-first surface; anything mouse can do, keyboard can do first.
- No palette classes in product code (systomic `prefer-semantic-colors`); tokens are semantic per theme.

## Constraints

- Repo: Next.js 16.5.3 App Router, TypeScript 7.1.2, Tailwind v4, bun only. Scaffold structure, fonts (Geist), `globals.css` `@theme inline` stay; the demo page content is replaced by the game on `/`.
- Linters that gate the work: oxfmt (format clean), oxlint correctness+suspicious, systomic presets (recommended + suggestions) with `focus-visible` error, `prefer-semantic-colors` / `no-hardcoded-values` / `letter-spacing` warn, `lint:styles` (stylelint) clean. Theme token definitions live in the theme and are not reported; component code must use semantic tokens.
- Keyboard-first interacts with systomic `hit-slop` (warn): controls keep reasonable targets without mouse-required styling.

## Approaches

Runner — two ways considered:

1. Canvas 2D game surface with a DOM shell (picked). One `<canvas>` draws the dino, ground, obstacles and clouds per frame with requestAnimationFrame; day/night and themes swap a palette read from CSS custom properties into JS at boot and on theme switch. Menus, score, picker live in DOM around it. Faithful arcade feel, one render path, collision and physics in one place.
2. DOM sprites — absolutely positioned divs moved by rAF. Pure-CSS theming, native text, but the pixel look is rougher and collision math mixes style-land with logic.

Canvas won on fidelity and one render path; the DOM shell carries everything themable.

Themes — two ways considered:

1. Premade theme set with a keyboard-first picker (picked). Four themes, CSS-variable tokens under a theme class; semantic names (`bg-surface`, `text-ink`, `accent-wellplaced`-style feedback colors stay game-internal) mapped per theme. No editor in scope.
2. User-built custom theme editor — bigger build, color UI must stay keyboard-first; rejected for this pass, parked as a future request.

Third-party clone libraries were ruled out: hand-rolled canvas keeps zero runtime deps and full control of feel.

## Parts decided as they were decided

- Stack stays as scaffolded; game is the homepage (`/`), replacing the create-next-app demo page — the demo markup (which carries the current lint warnings) goes away with it; layout structure, Geist fonts and `globals.css` `@theme inline` scaffolding stay. Game is one route page with a client component owning the canvas; no new dependencies (bun add nothing).
- Theme picker is DOM: a small list, arrow keys move, Enter applies, Esc closes, focus lands with a visible ring. Theme persists in localStorage alongside best score.
- Game keys: Space or ↑ jump (tap short / hold long), ↓ duck, Space restarts after game over, Esc pauses (pause overlay keyboard-operable or unpause on Esc). Exact restart key follows Chrome's Space-to-restart.
- Day/night and speed curve tuned to feel like Chrome's; exact numbers left to the builder spike, validated by playthrough, not by guesswork alone.
- Overlay states (start screen, game over, pause) are DOM, focus-managed, keyboard-first; systomic `no-conditional-overlay` stays silent because these open through state, not conditionals around overlays — builder verifies.
- Pause: Esc toggles pause directly and unpauses the same way; while paused the overlay shows a focused Resume button (Enter/Space activates, Esc also unpauses), game keys stop registering until unpause.

## What's left to the builder

- Exact pixel proportions of dino/obstacles, ground line, cloud shapes; sprite-free solid shapes with two-tone detail.
- Speed curve values, obstacle spawn table (min gaps, cluster odds), pterodactyl height bands, day/night threshold and transition.
- Theme palette hex values per theme, checked for text contrast (4.5:1 body) — builder runs the contrast check before shipping values.
- Game-over copy, start-screen hint copy, picker labels — short, plain.
- High-score reset affordance (keyboard-reachable).

## Builder-check settlements (my calls, one round only)

The builder reviewer asked seven questions; all were settled here rather than re-asked. Each is recorded so the calls can be checked while reading.

- **Game palette vs lint seam.** Every game color — dino body/eye, ground, clouds, obstacles, feedback flashes — is a CSS custom property per theme (semantic names like `--game-ground`, `--game-dino`), defined once per theme under its class and read by the canvas through `getComputedStyle` at boot, on theme switch, and on day/night switch. Component and canvas code never hardcode game colors; token *definitions* are exempt from `prefer-semantic-colors`/`no-hardcoded-values`, usage is not — so usage goes through the tokens only.
- **Day/night inside a run.** The cycle swaps the same token mechanism mid-run (no boot, no theme switch needed): each theme defines `--game-*-day` and `--game-*-night` pairs, and the canvas re-reads on the shift. The cycle runs in every theme; a dark theme's night state simply keeps its dark tokens.
- **Theme flash before hydration.** `layout.tsx` gets a tiny inline script before first paint: read localStorage, set `data-theme` on `<html>` immediately; CSS custom properties and the picker key off that attribute. No flash; fallback default theme when unset.
- **Base repo state.** The modified scaffold files and untracked lint configs (`.oxfmtrc.json`, `.oxlintrc.json`, `stylelint.config.mjs`) are this session's intended toolchain base — preserved, shipped with the work. The gating linters are oxfmt clean, `oxlint` correctness+suspicious, systomic presets 0 errors, `lint:styles` (stylelint) clean, and `bun run build` passing.
- **Scoring curve.** Score ticks scale with distance traveled (speed-scaled rate), Chrome-feel; exact rate lands in the builder spike with the speed curve.

