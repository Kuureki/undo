import type { Config } from "@/lib/config";

export function ReadyPanel({ cfg }: { cfg: Config }) {
  const mods = [
    cfg.mode === "time" ? `${cfg.secs}s timed` : "endless",
    cfg.ducks ? "flyers on" : "ground only",
    cfg.fast ? "fast speed" : "standard speed",
  ];
  return (
    <div id="readyPanel" className="pt-3 text-center">
      <p className="text-sm text-[var(--dim)]">
        press <kbd className="keychip mx-0.5">space</kbd> or tap track to start
      </p>
      <p id="readyMeta" className="mt-2 text-xs text-[var(--dim)]/75">
        {mods.join(" · ")}
      </p>
    </div>
  );
}
