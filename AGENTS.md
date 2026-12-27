# Working in this Vessel app

caretrun is a Vessel 0.2.0-alpha.18 app built with React, TypeScript and Tailwind CSS. Use bun for all scripts.

## Source layout

- `app/page.tsx` renders `<GameApp />`. `app/layout.tsx` supplies the title, meta description, favicon, compiled stylesheet and the first-paint theme script. Vessel writes the `<html>` and `<body>` document itself, so layouts must not render them; document-level classes live in `app/globals.css`.
- `components/`, `hooks/` and `lib/` hold the game UI, input hooks, engine, themes and storage. `@/*` maps to the project root through `tsconfig.json`; Vessel resolves it from there.
- `app/globals.css` is the Tailwind v4 source. Vessel's CSS pipeline does not run Tailwind, so `@tailwindcss/cli` compiles it to the gitignored `app/compiled.css`, which `app/layout.tsx` imports. Run `bun run css` after changing Tailwind classes while developing; `bun run css:watch` watches in the background. `predev`, `prebuild` and `preexport` compile it automatically once.
- `public/` holds static files: fonts under `public/assets/fonts`, the favicon, and nothing private.
- `tests/themes.test.ts` runs under bun.

## Verify

- Start dev with `bun run dev -- --no-open --port 0` (add `--engine node` if Blood is unavailable). Use `bun run explain -- /` after visiting the page to inspect the hydration mode and initial JavaScript size.
- Before finishing: `bun run check` (tsc), `bun run build`, `bun run export` (static site), `bun test`, `bun run lint`, `bun run lint:styles`, `bun run format:check`.
- Vessel is alpha software. See the [Vessel docs](https://vesseljs.com/llms.txt) for routing, data, rendering and deployment notes.
