import { describe, expect, test } from "bun:test";
import {
  DEFAULT_THEME,
  THEMES,
  THEME_NAMES,
  buildThemeCss,
  isThemeName,
  type Palette,
} from "../lib/themes";

const UPSTREAM_THEMES: string[] = [
  "8008",
  "9009",
  "80s_after_dark",
  "aether",
  "alduin",
  "alpine",
  "anti_hero",
  "arch",
  "aurora",
  "beach",
  "bento",
  "bingsu",
  "bliss",
  "blue_dolphin",
  "blueberry_dark",
  "blueberry_light",
  "botanical",
  "bouquet",
  "breeze",
  "bushido",
  "cafe",
  "camping",
  "carbon",
  "catppuccin",
  "chaos_theory",
  "cheesecake",
  "cherry_blossom",
  "comfy",
  "copper",
  "creamsicle",
  "cy_red",
  "cyberspace",
  "dark",
  "dark_magic_girl",
  "dark_note",
  "darling",
  "deku",
  "desert_oasis",
  "dev",
  "diner",
  "dino",
  "discord",
  "dmg",
  "dollar",
  "dots",
  "dracula",
  "drowning",
  "dualshot",
  "earthsong",
  "everblush",
  "evil_eye",
  "ez_mode",
  "fire",
  "fledgling",
  "fleuriste",
  "floret",
  "froyo",
  "frozen_llama",
  "fruit_chew",
  "fundamentals",
  "future_funk",
  "github",
  "godspeed",
  "graen",
  "grand_prix",
  "grape",
  "gruvbox_dark",
  "gruvbox_light",
  "hammerhead",
  "hanok",
  "hedge",
  "honey",
  "horizon",
  "husqy",
  "iceberg_dark",
  "iceberg_light",
  "incognito",
  "ishtar",
  "iv_clover",
  "iv_spade",
  "joker",
  "laser",
  "lavender",
  "leather",
  "lil_dragon",
  "lilac_mist",
  "lime",
  "luna",
  "macroblank",
  "magic_girl",
  "mashu",
  "matcha_moccha",
  "material",
  "matrix",
  "menthol",
  "metaverse",
  "metropolis",
  "mexican",
  "miami",
  "miami_nights",
  "midnight",
  "milkshake",
  "mint",
  "mizu",
  "modern_dolch",
  "modern_dolch_light",
  "modern_ink",
  "monokai",
  "moonlight",
  "mountain",
  "mr_sleeves",
  "ms_cupcakes",
  "muted",
  "nautilus",
  "nebula",
  "night_runner",
  "nord",
  "nord_light",
  "norse",
  "oblivion",
  "olive",
  "olivia",
  "onedark",
  "our_theme",
  "pale_nimbus",
  "paper",
  "passion_fruit",
  "pastel",
  "peach_blossom",
  "peaches",
  "phantom",
  "pink_lemonade",
  "pulse",
  "purpleish",
  "rainbow_trail",
  "red_dragon",
  "red_samurai",
  "repose_dark",
  "repose_light",
  "retro",
  "retrocast",
  "rgb",
  "rose_pine",
  "rose_pine_dawn",
  "rose_pine_moon",
  "rudy",
  "ryujinscales",
  "serika",
  "serika_dark",
  "sewing_tin",
  "sewing_tin_light",
  "shadow",
  "shoko",
  "slambook",
  "snes",
  "soaring_skies",
  "solarized_dark",
  "solarized_light",
  "solarized_osaka",
  "sonokai",
  "spiderman",
  "stealth",
  "strawberry",
  "striker",
  "suisei",
  "sunset",
  "superuser",
  "sweden",
  "tangerine",
  "taro",
  "terminal",
  "terra",
  "terrazzo",
  "terror_below",
  "tiramisu",
  "trackday",
  "trance",
  "tron_orange",
  "vaporwave",
  "vesper",
  "vesper_light",
  "viridescent",
  "voc",
  "vscode",
  "watermelon",
  "wavez",
  "witch_girl",
];

const HEX = /^#[0-9a-f]{6}$/i;
const PALETTE_KEYS: (keyof Palette)[] = [
  "bg",
  "surface",
  "surfaceHi",
  "muted",
  "dim",
  "accent",
  "text",
  "error",
  "kbdBg",
  "kbdFg",
  "caret",
];

describe("Monkeytype theme port", () => {
  test("includes all 187 upstream themes", () => {
    expect(UPSTREAM_THEMES).toHaveLength(187);
    for (const name of UPSTREAM_THEMES) {
      expect(THEME_NAMES).toContain(name);
      expect(isThemeName(name)).toBe(true);
    }
  });

  test("keeps the two local themes alongside the port", () => {
    expect(THEME_NAMES).toHaveLength(189);
    expect(isThemeName("moss")).toBe(true);
    expect(isThemeName("mono")).toBe(true);
  });

  test("uses the exact upstream base colors", () => {
    expect(THEMES["8008"].vars).toMatchObject({
      bg: "#333a45",
      accent: "#f44c7f",
      caret: "#f44c7f",
      text: "#e9ecf0",
      error: "#da3333",
    });
    expect(THEMES.alduin.vars).toMatchObject({
      bg: "#1c1c1c",
      surface: "#242424",
      accent: "#dfd7af",
      caret: "#e3e3e3",
      text: "#f5f3ed",
      error: "#af5f5f",
    });
    expect(THEMES.serika.vars).toMatchObject({
      bg: "#e1e1e3",
      surface: "#d1d3d8",
      accent: "#e2b714",
      caret: "#e2b714",
      text: "#323437",
      error: "#da3333",
    });
    expect(THEMES.serika.scheme).toBe("light");
    expect(THEMES.serika_dark.vars).toMatchObject({
      bg: "#323437",
      surface: "#2c2e31",
      accent: "#e2b714",
      caret: "#e2b714",
      text: "#d1d0c5",
      error: "#ca4754",
    });
    expect(THEMES.serika_dark.scheme).toBe("dark");
    expect(THEMES.vaporwave.vars).toMatchObject({
      bg: "#a4a7ea",
      surface: "#989bd9",
      accent: "#e368da",
      caret: "#28cafe",
      text: "#f1ebf1",
      error: "#573ca9",
    });
  });

  test("every theme has a complete six-digit palette", () => {
    for (const name of THEME_NAMES) {
      const theme = THEMES[name];
      expect(theme.name).toBe(name);
      expect(theme.scheme === "dark" || theme.scheme === "light").toBe(true);
      for (const key of PALETTE_KEYS) {
        expect(HEX.test(theme.vars[key])).toBe(true);
      }
    }
  });

  test("builds CSS with every palette variable and the color scheme", () => {
    const css = buildThemeCss(THEMES.serika);
    expect(css).toContain("--bg:#e1e1e3");
    expect(css).toContain("--surface:#d1d3d8");
    expect(css).toContain("--accent:#e2b714");
    expect(css).toContain("--caret:#e2b714");
    expect(css).toContain("--error:#da3333");
    expect(css).toContain("color-scheme:light");
    expect(css.startsWith(":root{")).toBe(true);
  });

  test("keeps the default valid and rejects unknown theme names", () => {
    expect(DEFAULT_THEME).toBe("alduin");
    expect(isThemeName(DEFAULT_THEME)).toBe(true);
    expect(isThemeName("not-a-theme")).toBe(false);
    expect(isThemeName("toString")).toBe(false);
    expect(isThemeName("")).toBe(false);
    expect(isThemeName(null)).toBe(false);
  });
});
