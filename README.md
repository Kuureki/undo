<p align="center">
  <img src=".github/logo.png" alt="caretrun logo" width="128" />
</p>

<h1 align="center">caretrun</h1>

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Roboto+Mono&pause=1000&color=DFD7AF&background=1C1C1C&center=true&vCenter=true&width=500&lines=jump+over+%7B+%23+%26%26+%3D%3E;duck+under+the+~;one+caret.+189+themes." alt="Jump over symbols, duck under flyers. One caret, 189 themes." />
</p>

<p align="center">
  <a href="https://did.undo.it">
  <img alt="Play at did.undo.it" src="https://img.shields.io/badge/Play_now-1c1c1c?style=for-the-badge" />
  </a>
</p>

<p align="center">
  <a href="#controls">Controls</a> · <a href="#scoring">Scoring</a> · <a href="#development">Development</a>
</p>

<br />

<h3 align="center">Tech Stack</h3>

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-1c1c1c?style=for-the-badge&logo=typescript&logoColor=dfd7af" />
  <img alt="React" src="https://img.shields.io/badge/React-1c1c1c?style=for-the-badge&logo=react&logoColor=dfd7af" />
  <img alt="Vessel" src="https://img.shields.io/badge/Vessel-1c1c1c?style=for-the-badge" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-1c1c1c?style=for-the-badge&logo=tailwindcss&logoColor=dfd7af" />
  <img alt="Bun" src="https://img.shields.io/badge/Bun-1c1c1c?style=for-the-badge&logo=bun&logoColor=dfd7af" />
</p>

<br />

---

Jump over `{` `#` `&&` `=>` and duck under flying `~`. The speed climbs the longer you survive.

## Features

- **Two modes:** timed (15, 30, 60, 120 or a custom 5–600 seconds) and endless
- **Modifiers:** toggle flyers and fast speed
- **Command palette:** themes and settings without leaving the keyboard
- **Run summary:** speed and input chart, obstacles cleared, peak speed, air time, close calls
- **Personal bests:** kept per mode and modifier combination, in your browser
- **Extras:** focus mode, optional synth audio, touch controls

## Controls

| Action                 | Keys                                                  |
| ---------------------- | ----------------------------------------------------- |
| Jump (hold for higher) | <kbd>Space</kbd> <kbd>↑</kbd> <kbd>W</kbd>            |
| Duck / drop faster     | <kbd>↓</kbd> <kbd>S</kbd>                             |
| Pause / resume         | <kbd>Esc</kbd>                                        |
| Command palette        | <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>           |
| Quick restart          | <kbd>Tab</kbd> (configurable: Tab, Enter, Esc or off) |

## Scoring

Distance earns points continuously, with bonuses on top:

| Bonus                   | Points |
| ----------------------- | ------ |
| Clear a ground obstacle | +25    |
| Clear a flyer           | +35    |
| Fast mode, per obstacle | +10    |
| Close call              | +15    |

## Themes

The default is **alduin**:

<p>
  <img alt="background #1c1c1c" src="https://img.shields.io/badge/bg-1c1c1c-1c1c1c?style=flat-square&labelColor=242424">
  <img alt="accent #dfd7af" src="https://img.shields.io/badge/accent-dfd7af-dfd7af?style=flat-square&labelColor=242424">
  <img alt="text #f5f3ed" src="https://img.shields.io/badge/text-f5f3ed-f5f3ed?style=flat-square&labelColor=242424">
</p>

There are 189 in total: 187 ported from [Monkeytype](https://github.com/monkeytypegame/monkeytype) (`frontend/src/ts/constants/themes.ts`), plus `moss` and `mono`. Theme and caret colours are mapped onto caretrun's palette. Monkeytype's custom CSS and UI effects are not included.

## Development

Requires [Bun](https://bun.sh) (the Vessel CLI runs on Node.js 22.18+ or Bun's Node compatibility).

```bash
git clone https://github.com/kuureki/undo.git
cd undo
bun install
bun run dev
```

Then open <http://localhost:3000>.

Tailwind v4 is compiled with `@tailwindcss/cli` into the gitignored `app/compiled.css`; `predev` and `prebuild` run it automatically. When editing Tailwind classes while the dev server is running, start `bun run css:watch` in a second terminal so the stylesheet rebuilds.

| Command               | Does                            |
| --------------------- | ------------------------------- |
| `bun run dev`         | Start the Vessel dev server     |
| `bun run css:watch`   | Rebuild Tailwind CSS on change  |
| `bun run build`       | Production build                |
| `bun run start`       | Serve the build                 |
| `bun run export`      | Export a static site to `dist/` |
| `bun run check`       | Type-check with TypeScript      |
| `bun test`            | Run tests                       |
| `bun run lint`        | Lint with oxlint                |
| `bun run lint:styles` | Lint CSS with Stylelint         |
| `bun run format`      | Format with oxfmt               |

## Project layout

```text
app/          Vessel routes, layout and global styles
components/   UI: canvas, HUD, palette, panels
hooks/        Keyboard handling
lib/game/     Engine and renderer
lib/          Config, storage, themes, audio
public/       Fonts and static assets
tests/        Tests
```

## Credits

Themes and visual inspiration from [Monkeytype](https://github.com/monkeytypegame/monkeytype).
