export type ThemeName =
  | "alduin"
  | "paper"
  | "moss"
  | "serika"
  | "carbon"
  | "nord"
  | "olivia"
  | "mono";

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
}

export interface Theme {
  name: ThemeName;
  scheme: ThemeScheme;
  vars: Palette;
}

export const THEME_TAG_ID = "first-paint-theme";
export const STORAGE_THEME_CSS = "did.firstPaintThemeCss";
export const DEFAULT_THEME: ThemeName = "alduin";

export const THEMES: Record<ThemeName, Theme> = {
  alduin: {
    name: "alduin",
    scheme: "dark",
    vars: {
      bg: "#1c1c1c",
      surface: "#242424",
      surfaceHi: "#2e2e2e",
      muted: "#4a4a4a",
      dim: "#8c8a80",
      accent: "#dfd7af",
      text: "#f0ede4",
      error: "#d75f5f",
      kbdBg: "#323230",
      kbdFg: "#e2dfd5",
    },
  },
  paper: {
    name: "paper",
    scheme: "light",
    vars: {
      bg: "#eeebe2",
      surface: "#e3dfd3",
      surfaceHi: "#d6d1c3",
      muted: "#b5afa0",
      dim: "#5e5a50",
      accent: "#7a5c12",
      text: "#23221f",
      error: "#b83232",
      kbdBg: "#d4cfc1",
      kbdFg: "#23221f",
    },
  },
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
    },
  },
  serika: {
    name: "serika",
    scheme: "dark",
    vars: {
      bg: "#323437",
      surface: "#2c2e31",
      surfaceHi: "#3b3e42",
      muted: "#52555a",
      dim: "#93969c",
      accent: "#e2b714",
      text: "#d1d0c5",
      error: "#ca4754",
      kbdBg: "#42454a",
      kbdFg: "#e5e4dc",
    },
  },
  carbon: {
    name: "carbon",
    scheme: "dark",
    vars: {
      bg: "#19191b",
      surface: "#222225",
      surfaceHi: "#2d2d31",
      muted: "#494950",
      dim: "#8f8f99",
      accent: "#f66e0d",
      text: "#ededf0",
      error: "#e5484d",
      kbdBg: "#303036",
      kbdFg: "#e4e4e9",
    },
  },
  nord: {
    name: "nord",
    scheme: "dark",
    vars: {
      bg: "#242933",
      surface: "#2e3440",
      surfaceHi: "#3b4252",
      muted: "#4c566a",
      dim: "#8d99ae",
      accent: "#88c0d0",
      text: "#eceff4",
      error: "#bf616a",
      kbdBg: "#3b4252",
      kbdFg: "#e5e9f0",
    },
  },
  olivia: {
    name: "olivia",
    scheme: "dark",
    vars: {
      bg: "#1c1b1d",
      surface: "#262427",
      surfaceHi: "#333035",
      muted: "#504b53",
      dim: "#9a929e",
      accent: "#deaf9d",
      text: "#f2efed",
      error: "#e05d6f",
      kbdBg: "#343136",
      kbdFg: "#ece8e5",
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
    },
  },
};

export const THEME_NAMES = Object.keys(THEMES) as ThemeName[];

export function isThemeName(value: unknown): value is ThemeName {
  return typeof value === "string" && value in THEMES;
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
};

export function buildThemeCss(theme: Theme): string {
  const body = (Object.keys(CSS_VAR_NAMES) as (keyof Palette)[])
    .map((key) => `${CSS_VAR_NAMES[key]}:${theme.vars[key]}`)
    .join(";");
  return `:root{${body};color-scheme:${theme.scheme}}`;
}

export function applyTheme(name: ThemeName, { persist = false }: { persist?: boolean } = {}): void {
  if (typeof document === "undefined") return;
  const theme = THEMES[name] ?? THEMES[DEFAULT_THEME];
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
