import type { Theme } from "@/lib/themes";

export function ThemeBubble({ theme, className }: { theme: Theme; className?: string }) {
  return (
    <span
      className={
        className ??
        "inline-flex items-center gap-1 rounded-full border border-[var(--muted)]/50 px-1.5 py-1"
      }
      style={{ backgroundColor: theme.vars.bg }}
    >
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: theme.vars.accent }}
      />
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: theme.vars.text }}
      />
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: theme.vars.dim }}
      />
    </span>
  );
}
