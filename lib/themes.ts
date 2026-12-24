import { MONKEYTYPE_THEMES, type MonkeytypeTheme } from "./monkeytype-themes";

export type ThemeName = string;
export type ThemeScheme = "dark" | "light";

export interface Palette {
  bg: string;
  surface: string;
  surfaceHi: string;
  muted: string;
  dim: string;
  accent: string;
  text: string;
  error: string;
  kbdBg: string;
  kbdFg: string;
  caret: string;
}

export interface Theme {
  name: ThemeName;
  scheme: ThemeScheme;
  vars: Palette;
}

export const THEME_TAG_ID = "first-paint-theme";
export const STORAGE_THEME_CSS = "did.firstPaintThemeCss";
export const DEFAULT_THEME: ThemeName = "alduin";

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function parseHex(hex: string): Rgb & { a: number } {
  const raw = hex.replace("#", "");
  const full =
    raw.length === 3 || raw.length === 4
      ? raw
          .split("")
          .map((c) => c + c)
          .join("")
      : raw;
  if (full.length !== 6 && full.length !== 8) {
    throw new Error(`Invalid theme color: ${hex}`);
  }
  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
    a: full.length === 8 ? Number.parseInt(full.slice(6, 8), 16) / 255 : 1,
  };
}

function hexPart(value: number): string {
  return Math.max(0, Math.min(255, Math.round(value)))
    .toString(16)
    .padStart(2, "0");
}

function toHex({ r, g, b }: Rgb): string {
  return `#${hexPart(r)}${hexPart(g)}${hexPart(b)}`;
}

function linearChannel(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function normalize(hex: string, under = "#000000"): string {
  const color = parseHex(hex);
  if (color.a >= 1) return toHex(color);
  const base = parseHex(under);
  return toHex({
    r: color.r * color.a + base.r * (1 - color.a),
    g: color.g * color.a + base.g * (1 - color.a),
    b: color.b * color.a + base.b * (1 - color.a),
  });
}

function mix(from: string, to: string, amount: number): string {
  const a = parseHex(from);
  const b = parseHex(to);
  return toHex({
    r: a.r + (b.r - a.r) * amount,
    g: a.g + (b.g - a.g) * amount,
    b: a.b + (b.b - a.b) * amount,
  });
}

function luminance(hex: string): number {
  const { r, g, b } = parseHex(hex);
  return 0.2126 * linearChannel(r) + 0.7152 * linearChannel(g) + 0.0722 * linearChannel(b);
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function readableBlend(bg: string, from: string, to: string): string {
  const target = 4.5;
  if (contrast(bg, from) >= target) return from;
  if (contrast(bg, to) < target) {
    return contrast(bg, to) >= contrast(bg, from) ? to : from;
  }
  let low = 0;
  let high = 1;
  for (let i = 0; i < 12; i++) {
    const mid = (low + high) / 2;
    if (contrast(bg, mix(from, to, mid)) >= target) high = mid;
    else low = mid;
  }
  return mix(from, to, high);
}

function schemeFor(bg: string): ThemeScheme {
  return luminance(bg) > 0.35 ? "light" : "dark";
}

function fromMonkeytype(name: string, source: MonkeytypeTheme): Theme {
  const bg = normalize(source.bg);
  const sub = normalize(source.sub, bg);
  const subAlt = normalize(source.subAlt, bg);
  const text = normalize(source.text, bg);
  const surfaceHi = mix(subAlt, sub, 0.28);
  return {
    name,
    scheme: schemeFor(bg),
    vars: {
      bg,
      surface: subAlt,
      surfaceHi,
      muted: mix(bg, sub, 0.72),
      dim: readableBlend(bg, sub, text),
      accent: normalize(source.main, bg),
      text,
      error: normalize(source.error, bg),
      kbdBg: mix(surfaceHi, sub, 0.18),
      kbdFg: text,
      caret: normalize(source.caret, bg),
    },
  };
}

const LOCAL_THEMES: Record<string, Theme> = {
  moss: {
    name: "moss",
    scheme: "dark",
    vars: {
      bg: "#181e1a",
      surface: "#202823",
      surfaceHi: "#2a352e",
      muted: "#46544b",
      dim: "#869985",
      accent: "#a8cf8e",
      text: "#e8efe4",
      error: "#e06c75",
      kbdBg: "#2b362f",
      kbdFg: "#dbe6d7",
      caret: "#a8cf8e",
    },
  },
  mono: {
    name: "mono",
    scheme: "dark",
    vars: {
      bg: "#0d0d0d",
      surface: "#161616",
      surfaceHi: "#242424",
      muted: "#3e3e3e",
      dim: "#8a8a8a",
      accent: "#ffffff",
      text: "#f5f5f5",
      error: "#ff5252",
      kbdBg: "#262626",
      kbdFg: "#f0f0f0",
      caret: "#ffffff",
    },
  },
};

const PORTS: [string, Theme][] = Object.entries(MONKEYTYPE_THEMES).map(([name, source]) => [
  name,
  fromMonkeytype(name, source),
]);

export const THEMES: Record<ThemeName, Theme> = Object.fromEntries(
  [...PORTS, ...Object.entries(LOCAL_THEMES)].toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
);

export const THEME_NAMES = Object.keys(THEMES);

export function isThemeName(value: unknown): value is ThemeName {
  return typeof value === "string" && Object.hasOwn(THEMES, value);
}

const CSS_VAR_NAMES: Record<keyof Palette, string> = {
  bg: "--bg",
  surface: "--surface",
  surfaceHi: "--surface-hi",
  muted: "--muted",
  dim: "--dim",
  accent: "--accent",
  text: "--text",
  error: "--error",
  kbdBg: "--kbd-bg",
  kbdFg: "--kbd-fg",
  caret: "--caret",
};

export function buildThemeCss(theme: Theme): string {
  const body = (Object.keys(CSS_VAR_NAMES) as (keyof Palette)[])
    .map((key) => `${CSS_VAR_NAMES[key]}:${theme.vars[key]}`)
    .join(";");
  return `:root{${body};color-scheme:${theme.scheme}}`;
}

export function applyTheme(name: ThemeName, { persist = false }: { persist?: boolean } = {}): void {
  if (typeof document === "undefined") return;
  const theme = isThemeName(name) ? THEMES[name] : THEMES[DEFAULT_THEME];
  document.documentElement.dataset.theme = theme.name;
  const css = buildThemeCss(theme);
  let tag = document.getElementById(THEME_TAG_ID) as HTMLStyleElement | null;
  if (!tag) {
    tag = document.createElement("style");
    tag.id = THEME_TAG_ID;
    document.head.appendChild(tag);
  }
  tag.textContent = css;
  if (persist) {
    try {
      localStorage.setItem(STORAGE_THEME_CSS, css);
    } catch {}
  }
}
