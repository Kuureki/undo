export function subscribeNoop(): () => void {
  return () => {};
}

export function getTrue(): boolean {
  return true;
}

export function getFalse(): boolean {
  return false;
}

const COARSE_QUERY = "(pointer: coarse)";

function subscribeCoarse(listener: () => void): () => void {
  const mql = window.matchMedia(COARSE_QUERY);
  mql.addEventListener("change", listener);
  return () => mql.removeEventListener("change", listener);
}

export function getCoarsePointer(): boolean {
  return window.matchMedia(COARSE_QUERY).matches;
}

export function getModLabel(): string {
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent) ? "⌘" : "ctrl";
}

export function getModLabelServer(): string {
  return "ctrl";
}

export { subscribeCoarse };
