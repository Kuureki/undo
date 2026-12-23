"use client";

import type { ToastItem, ToastKind } from "@/lib/toast";

function borderFor(kind: ToastKind): string {
  if (kind === "accent") return "var(--accent)";
  if (kind === "error") return "var(--error)";
  return "var(--muted)";
}

function dotFor(kind: ToastKind): string {
  if (kind === "accent") return "var(--accent)";
  if (kind === "error") return "var(--error)";
  return "var(--dim)";
}

export function Toasts({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div
      id="toastStack"
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-40 flex max-w-[320px] flex-col gap-2"
    >
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onDismiss(t.id)}
          className="pointer-events-auto flex cursor-pointer items-center gap-2.5 rounded-lg border bg-[var(--surface)] px-3.5 py-2.5 text-left text-xs text-[var(--text)] shadow-lg transition-opacity"
          style={{ borderColor: borderFor(t.kind) }}
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: dotFor(t.kind) }}
          />
          <span>{t.message}</span>
        </button>
      ))}
    </div>
  );
}
