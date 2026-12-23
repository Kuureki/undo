export const THEMES = ["chrome", "night", "crt", "paper"] as const;

export type Theme = (typeof THEMES)[number];

const isTheme = (value: string | null): value is Theme =>
  value !== null && (THEMES as readonly string[]).includes(value);

export function applyTheme(name: string): Theme {
  const theme: Theme = isTheme(name) ? (name as Theme) : "chrome";
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.setAttribute("data-theme", theme);
  }
  try {
    localStorage.setItem("dino-theme", theme);
  } catch {
    // storage unavailable (tests, private mode): the attribute still applies
  }
  return theme;
}

export function currentTheme(): Theme {
  try {
    const stored = localStorage.getItem("dino-theme");
    if (isTheme(stored)) return stored;
  } catch {
    // fall through to default
  }
  return "chrome";
}
