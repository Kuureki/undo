import { test, expect, beforeEach, afterEach } from "bun:test";
import { recordBest, readBest, resetAll } from "../../components/dino-runner/score-store";

const storage = new Map<string, string>();

beforeEach(() => {
  storage.clear();
  (globalThis as any).localStorage = {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => {
      storage.set(k, v);
    },
    removeItem: (k: string) => {
      storage.delete(k);
    },
  };
});

afterEach(() => {
  delete (globalThis as any).localStorage;
});

test("recordBest keeps the higher score", () => {
  recordBest(50);
  expect(readBest()).toBe(50);
  recordBest(30);
  expect(readBest()).toBe(50);
  recordBest(80);
  expect(readBest()).toBe(80);
});

test("corrupt stored best falls back to 0 without throwing", () => {
  storage.set("dino-best", "garbage");
  expect(readBest()).toBe(0);
  recordBest(10);
  expect(readBest()).toBe(10);
});

test("resetAll clears both stores", () => {
  recordBest(50);
  storage.set("dino-theme", "night");
  resetAll();
  expect(readBest()).toBe(0);
  expect(storage.has("dino-theme")).toBe(false);
});
