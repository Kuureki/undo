import { test, expect, beforeEach, afterEach } from "bun:test";
import { applyTheme } from "../../components/dino-runner/theme-store";

// bun test has no DOM; shim the two globals applyTheme touches (unavoidable here).
const attributeCalls: Array<[string, string]> = [];
const storage = new Map<string, string>();

beforeEach(() => {
  attributeCalls.length = 0;
  storage.clear();
  (globalThis as any).document = {
    documentElement: {
      setAttribute: (name: string, value: string) => {
        attributeCalls.push([name, value]);
      },
    },
  };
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
  delete (globalThis as any).document;
  delete (globalThis as any).localStorage;
});

test("applyTheme returns the theme name and persists it", () => {
  const result = applyTheme("night");
  expect(result).toBe("night");
  expect(attributeCalls).toContainEqual(["data-theme", "night"]);
  expect(storage.get("dino-theme")).toBe("night");
});

test("applyTheme falls back to chrome for an invalid name without throwing", () => {
  const result = applyTheme("purple");
  expect(result).toBe("chrome");
  expect(attributeCalls).toContainEqual(["data-theme", "chrome"]);
  expect(storage.get("dino-theme")).toBe("chrome");
});
