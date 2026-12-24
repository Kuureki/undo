import { beep } from "./audio";
import { PRESET_DURATIONS, QUICK_RESTART_OPTIONS, type Config } from "./config";
import { THEMES, THEME_NAMES, type ThemeName } from "./themes";
import type { ToastKind } from "./toast";

export interface CommandItem {
  label: string;
  keywords?: string;
  badge?: string;
  kbd?: string;
  active?: boolean;
  themeName?: ThemeName;
  run: () => void;
}

export interface CommandGroup {
  title: string;
  items: CommandItem[];
  onHover?: (item: CommandItem | undefined) => void;
  onRevert?: () => void;
}

export interface CommandContext {
  cfg: Config;
  enterGroup: (group: CommandGroup) => void;
  close: () => void;
  toast: (message: string, kind?: ToastKind) => void;
  applyConfig: (patch: Partial<Config>) => void;
  previewTheme: (name: ThemeName) => void;
  clearThemePreview: () => void;
  resetGame: () => void;
  openCustomDuration: () => void;
  openResetBests: () => void;
}

export type PaletteBase = Omit<CommandContext, "enterGroup" | "close">;

export function buildThemeGroup(ctx: CommandContext): CommandGroup {
  return {
    title: "theme",
    items: THEME_NAMES.map((name) => {
      const theme = THEMES[name];
      return {
        label: theme.name,
        keywords: `${theme.name.replaceAll("_", " ")} ${theme.scheme} theme`,
        themeName: theme.name,
        active: ctx.cfg.theme === theme.name,
        run: () => {
          ctx.applyConfig({ theme: theme.name });
          ctx.clearThemePreview();
          ctx.close();
          ctx.toast(`Theme: ${theme.name}`, "accent");
        },
      };
    }),
    onHover: (item) => {
      if (item?.themeName) ctx.previewTheme(item.themeName);
    },
    onRevert: () => ctx.clearThemePreview(),
  };
}

function buildModeGroup(ctx: CommandContext): CommandGroup {
  return {
    title: "mode",
    items: [
      {
        label: "time",
        keywords: "timed countdown",
        active: ctx.cfg.mode === "time",
        run: () => {
          ctx.applyConfig({ mode: "time" });
          ctx.close();
          ctx.toast("Mode: time");
        },
      },
      {
        label: "endless",
        keywords: "infinite survival",
        active: ctx.cfg.mode === "endless",
        run: () => {
          ctx.applyConfig({ mode: "endless" });
          ctx.close();
          ctx.toast("Mode: endless");
        },
      },
    ],
  };
}

function buildDurationGroup(ctx: CommandContext): CommandGroup {
  const items: CommandItem[] = PRESET_DURATIONS.map((sec) => ({
    label: `${sec} seconds`,
    keywords: `${sec}s`,
    active: ctx.cfg.mode === "time" && ctx.cfg.secs === sec,
    run: () => {
      ctx.applyConfig({ mode: "time", secs: sec });
      ctx.close();
      ctx.toast(`Duration: ${sec}s`);
    },
  }));
  items.push({
    label: "custom duration…",
    keywords: "custom input seconds",
    run: () => {
      ctx.close();
      ctx.openCustomDuration();
    },
  });
  return { title: "duration", items };
}

function buildQuickRestartGroup(ctx: CommandContext): CommandGroup {
  return {
    title: "quick restart",
    items: QUICK_RESTART_OPTIONS.map((opt) => ({
      label: opt,
      keywords: "restart binding key",
      active: ctx.cfg.quickRestart === opt,
      run: () => {
        ctx.applyConfig({ quickRestart: opt });
        ctx.close();
        ctx.toast(`Quick restart: ${opt}`);
      },
    })),
  };
}

export function buildRootCommands(ctx: CommandContext): CommandItem[] {
  const { cfg } = ctx;
  return [
    {
      label: "Theme…",
      keywords: "color palette appearance dark light monkeytype",
      badge: cfg.theme,
      run: () => ctx.enterGroup(buildThemeGroup(ctx)),
    },
    {
      label: "Mode…",
      keywords: "endless time timed game mode",
      badge: cfg.mode,
      run: () => ctx.enterGroup(buildModeGroup(ctx)),
    },
    {
      label: "Duration…",
      keywords: "seconds timer 15 30 60 120 custom",
      badge: cfg.mode === "time" ? `${cfg.secs}s` : "endless",
      run: () => ctx.enterGroup(buildDurationGroup(ctx)),
    },
    {
      label: "Quick restart key…",
      keywords: "hotkey shortcut tab enter esc off",
      badge: cfg.quickRestart,
      run: () => ctx.enterGroup(buildQuickRestartGroup(ctx)),
    },
    {
      label: "Toggle flyers (~)",
      keywords: "duck aerial obstacles birds",
      badge: cfg.ducks ? "on" : "off",
      run: () => {
        const next = !cfg.ducks;
        ctx.applyConfig({ ducks: next });
        ctx.close();
        ctx.toast(`Flyers: ${next ? "on" : "off"}`);
      },
    },
    {
      label: "Toggle fast speed",
      keywords: "hard speed turbo quick",
      badge: cfg.fast ? "on" : "off",
      run: () => {
        const next = !cfg.fast;
        ctx.applyConfig({ fast: next });
        ctx.close();
        ctx.toast(`Fast mode: ${next ? "on" : "off"}`);
      },
    },
    {
      label: "Toggle focus mode",
      keywords: "zen hide chrome minimal distraction",
      badge: cfg.focusMode ? "on" : "off",
      run: () => {
        const next = !cfg.focusMode;
        ctx.applyConfig({ focusMode: next });
        ctx.close();
        ctx.toast(`Focus mode: ${next ? "on" : "off"}`);
      },
    },
    {
      label: "Toggle synth audio",
      keywords: "mute volume sfx sound",
      badge: cfg.sound ? "on" : "off",
      run: () => {
        const next = !cfg.sound;
        ctx.applyConfig({ sound: next });
        if (next) beep(520, 0.06);
        ctx.close();
        ctx.toast(`Audio: ${next ? "on" : "off"}`);
      },
    },
    {
      label: "Restart run",
      keywords: "reset new game",
      kbd: cfg.quickRestart !== "off" ? cfg.quickRestart : "",
      run: () => {
        ctx.close();
        ctx.resetGame();
      },
    },
    {
      label: "Reset personal bests…",
      keywords: "clear delete high scores pb",
      run: () => {
        ctx.close();
        ctx.openResetBests();
      },
    },
  ];
}
