import {
  DEFAULT_CFG,
  loadBests,
  loadConfig,
  saveBests,
  saveConfig,
  type Bests,
  type Config,
} from "./config";

export interface PersistedState {
  cfg: Config;
  bests: Bests;
}

const SERVER_STATE: PersistedState = { cfg: DEFAULT_CFG, bests: {} };
let clientState: PersistedState | null = null;
const listeners = new Set<() => void>();

function read(): PersistedState {
  if (!clientState) clientState = { cfg: loadConfig(), bests: loadBests() };
  return clientState;
}

function emit(): void {
  for (const listener of listeners) listener();
}

export function subscribePersisted(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPersistedSnapshot(): PersistedState {
  return read();
}

export function getPersistedServerSnapshot(): PersistedState {
  return SERVER_STATE;
}

export function updateConfig(patch: Partial<Config>): void {
  const prev = read();
  const cfg = { ...prev.cfg, ...patch };
  clientState = { ...prev, cfg };
  saveConfig(cfg);
  emit();
}

export function clearBests(): void {
  const prev = read();
  clientState = { ...prev, bests: {} };
  saveBests({});
  emit();
}

export function recordBest(key: string, score: number): void {
  const prev = read();
  const bests = { ...prev.bests, [key]: score };
  clientState = { ...prev, bests };
  saveBests(bests);
  emit();
}
