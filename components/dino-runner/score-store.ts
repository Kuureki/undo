const BEST_KEY = "dino-best";
const THEME_KEY = "dino-theme";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return (JSON.parse(raw) as T) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable: best-effort
  }
}

export function readBest(): number {
  const raw = read<number>(BEST_KEY, 0);
  return typeof raw === "number" && Number.isFinite(raw) ? Math.floor(raw) : 0;
}

export function recordBest(score: number): number {
  const current = readBest();
  if (score > current) write(BEST_KEY, Math.floor(score));
  return readBest();
}

export function resetAll(): void {
  try {
    localStorage.removeItem(BEST_KEY);
    localStorage.removeItem(THEME_KEY);
  } catch {
    // storage unavailable
  }
}
