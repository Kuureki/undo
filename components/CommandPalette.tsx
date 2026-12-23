"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  buildRootCommands,
  buildThemeGroup,
  type CommandContext,
  type CommandGroup,
  type PaletteBase,
} from "@/lib/commands";
import { fuzzyScore } from "@/lib/fuzzy";
import { THEMES } from "@/lib/themes";
import { ThemeBubble } from "./ThemeBubble";

interface Props {
  open: boolean;
  initialGroup: "theme" | null;
  base: PaletteBase;
  onClose: () => void;
}

function focusPaletteInput(): void {
  requestAnimationFrame(() => {
    document.getElementById("paletteInput")?.focus();
  });
}

export function CommandPalette({ open, initialGroup, base, onClose }: Props) {
  const [groupState, setGroupState] = useState<CommandGroup | null | undefined>(undefined);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const enterGroup = useCallback((next: CommandGroup) => {
    setGroupState(next);
    setQuery("");
    setIndex(0);
    focusPaletteInput();
  }, []);

  const close = useCallback(() => {
    base.clearThemePreview();
    onClose();
  }, [base, onClose]);

  const ctx: CommandContext = { ...base, enterGroup, close };

  const group: CommandGroup | null =
    groupState !== undefined ? groupState : initialGroup === "theme" ? buildThemeGroup(ctx) : null;

  const source = group ? group.items : buildRootCommands(ctx);
  const filtered = source
    .map((item) => ({
      item,
      score: Math.max(
        fuzzyScore(query, item.label),
        item.keywords ? fuzzyScore(query, item.keywords) * 0.7 : 0,
      ),
    }))
    .filter((x) => x.score > 0)
    .toSorted((a, b) => b.score - a.score)
    .map((x) => x.item);
  const activeIndex = Math.min(index, Math.max(0, filtered.length - 1));
  const activeItem = filtered[activeIndex];

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      document.getElementById("paletteInput")?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    group?.onHover?.(activeItem);
  });

  useEffect(() => {
    if (!open || filtered.length === 0) return;
    const row = listRef.current?.children[activeIndex];
    if (row instanceof HTMLElement) row.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex, filtered.length]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        e.preventDefault();
        close();
      } else if (e.code === "ArrowDown") {
        e.preventDefault();
        if (filtered.length > 0) setIndex((activeIndex + 1) % filtered.length);
      } else if (e.code === "ArrowUp") {
        e.preventDefault();
        if (filtered.length > 0) setIndex((activeIndex - 1 + filtered.length) % filtered.length);
      } else if (e.code === "Enter") {
        e.preventDefault();
        activeItem?.run();
      } else if (e.code === "Backspace" && query === "" && group) {
        e.preventDefault();
        group.onRevert?.();
        setGroupState(null);
        setQuery("");
        setIndex(0);
        focusPaletteInput();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered.length, activeIndex, activeItem, query, group, close]);

  return (
    <div
      id="paletteBackdrop"
      className={`overlay-backdrop fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh] ${open ? "" : "hidden"}`}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="flex w-full max-w-[560px] flex-col overflow-hidden rounded-xl border border-[var(--muted)]/60 bg-[var(--surface)] shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-[var(--muted)]/40 px-3.5 py-3">
          <span className="text-sm text-[var(--accent)] select-none" aria-hidden="true">
            &gt;
          </span>
          {group ? (
            <span
              id="paletteCrumb"
              className="shrink-0 rounded bg-[var(--surface-hi)] px-2 py-0.5 text-xs text-[var(--accent)]"
            >
              {group.title}
            </span>
          ) : null}
          <input
            id="paletteInput"
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="Type a command, theme, or mode..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--dim)] focus:outline-none"
          />
          <kbd className="keychip shrink-0">esc</kbd>
        </div>
        <div
          ref={listRef}
          id="paletteList"
          role="listbox"
          className="thin-scroll flex max-h-[340px] flex-col gap-0.5 overflow-y-auto p-1.5"
        >
          {filtered.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-[var(--dim)]">
              No matching commands
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={idx}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                data-active={idx === activeIndex ? "true" : "false"}
                className="palette-item flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs text-[var(--dim)] transition-colors hover:text-[var(--text)]"
                onMouseEnter={() => {
                  if (activeIndex !== idx) setIndex(idx);
                }}
                onClick={() => item.run()}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {item.active ? (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                  ) : null}
                  <span className="truncate">{item.label}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {item.themeName ? <ThemeBubble theme={THEMES[item.themeName]} /> : null}
                  {!item.themeName && item.badge ? (
                    <span className="rounded bg-[var(--bg)]/60 px-1.5 py-0.5 text-[11px] text-[var(--dim)]">
                      {item.badge}
                    </span>
                  ) : null}
                  {item.kbd ? <kbd className="keychip">{item.kbd}</kbd> : null}
                </div>
              </button>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-[var(--muted)]/35 bg-[var(--bg)]/40 px-3.5 py-2 text-[11px] text-[var(--dim)]">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="keychip mr-1">↑↓</kbd>navigate
            </span>
            <span>
              <kbd className="keychip mr-1">↵</kbd>select
            </span>
            {group ? (
              <span>
                <kbd className="keychip mr-1">⌫</kbd>back
              </span>
            ) : null}
          </div>
          <span id="paletteCount" className="tabular-nums">
            {`${filtered.length} ${filtered.length === 1 ? "item" : "items"}`}
          </span>
        </div>
      </div>
    </div>
  );
}
