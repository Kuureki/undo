import { DEFAULT_THEME, isThemeName, type ThemeName } from "./themes";

export type GameMode = "time" | "endless";
export type QuickRestart = "tab" | "enter" | "esc" | "off";

export interface Config {
  ducks: boolean;
  fast: boolean;
  mode: GameMode;
  secs: number;
  theme: ThemeName;
  quickRestart: QuickRestart;
  focusMode: boolean;
  sound: boolean;
}

export type Bests = Record<string, number>;

export const STORAGE_CFG = "did.caretrun.cfg";
export const STORAGE_BEST = "did.caretrun.best";
export const PRESET_DURATIONS = [15, 30, 60, 120];
export const QUICK_RESTART_OPTIONS: QuickRestart[] = ["tab", "enter", "esc", "off"];
export const MIN_SECS = 5;
export const MAX_SECS = 600;

export const DEFAULT_CFG: Config = {
  ducks: true,
  fast: false,
  mode: "time",
  secs: 30,
  theme: DEFAULT_THEME,
  quickRestart: "tab",
  focusMode: false,
  sound: false,
};

export function loadConfig(): Config {
  const cfg: Config = { ...DEFAULT_CFG };
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_CFG) ?? "null");
    if (!raw || typeof raw !== "object") return cfg;
    const rec = raw as Record<string, unknown>;
    if (typeof rec.ducks === "boolean") cfg.ducks = rec.ducks;
    if (typeof rec.fast === "boolean") cfg.fast = rec.fast;
    if (rec.mode === "endless" || rec.mode === "time") cfg.mode = rec.mode;
    if (typeof rec.secs === "number" && rec.secs >= MIN_SECS && rec.secs <= MAX_SECS) {
      cfg.secs = Math.round(rec.secs);
    }
    if (isThemeName(rec.theme)) cfg.theme = rec.theme;
    if (QUICK_RESTART_OPTIONS.includes(rec.quickRestart as QuickRestart)) {
      cfg.quickRestart = rec.quickRestart as QuickRestart;
    }
    if (typeof rec.focusMode === "boolean") cfg.focusMode = rec.focusMode;
    if (typeof rec.sound === "boolean") cfg.sound = rec.sound;
  } catch {}
  return cfg;
}

export function loadBests(): Bests {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_BEST) ?? "null");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      const bests: Bests = {};
      for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
        if (typeof value === "number") bests[key] = value;
      }
      return bests;
    }
  } catch {}
  return {};
}

export function saveConfig(cfg: Config): void {
  try {
    localStorage.setItem(STORAGE_CFG, JSON.stringify(cfg));
  } catch {}
}

export function saveBests(bests: Bests): void {
  try {
    localStorage.setItem(STORAGE_BEST, JSON.stringify(bests));
  } catch {}
}

export function bestKey(cfg: Pick<Config, "mode" | "secs" | "ducks" | "fast">): string {
  return [cfg.mode, cfg.mode === "time" ? cfg.secs : "", cfg.ducks, cfg.fast].join("|");
}
