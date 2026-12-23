"use client";

import { useEffect, useRef, useState } from "react";
import { applyTheme, currentTheme, THEMES, type Theme } from "./theme-store";

const labels: Record<Theme, string> = {
  chrome: "Chrome default",
  night: "Night",
  crt: "CRT green",
  paper: "Paper",
};

export function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<Theme>(currentTheme());
  const listboxRef = useRef<HTMLUListElement>(null);

  const apply = (theme: Theme) => {
    applyTheme(theme);
    setActive(theme);
    setOpen(false);
  };

  const move = (step: number) => {
    const index = THEMES.indexOf(active);
    const next = THEMES[(index + step + THEMES.length) % THEMES.length];
    setActive(next);
    const item = listboxRef.current?.children[THEMES.indexOf(next)] as HTMLElement | undefined;
    item?.focus();
  };

  useEffect(() => {
    if (open) {
      const first = listboxRef.current?.children[THEMES.indexOf(active)] as HTMLElement | undefined;
      first?.focus();
    }
  }, [open, active]);

  useEffect(() => {
    const sync = () => setActive(currentTheme());
    window.addEventListener("storage", sync);
    // attribute changes from outside the picker (reset all) may not fire storage on same tab
    const observer = new MutationObserver(() => sync());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    sync();
    return () => {
      window.removeEventListener("storage", sync);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="relative">
      <button
        type="button"
        suppressHydrationWarning
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="border-foreground/30 bg-background text-foreground focus-visible:ring-foreground cursor-pointer rounded border px-2 py-1 select-none focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        Theme: {labels[active]}
      </button>
      {open && (
        <ul
          ref={listboxRef}
          role="listbox"
          aria-label="Pick a theme"
          tabIndex={-1}
          className="border-foreground/30 bg-background text-foreground absolute right-0 mt-1 w-44 rounded border focus-visible:outline-none"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setActive(currentTheme());
              setOpen(false);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              move(1);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              move(-1);
            } else if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              apply(active);
            }
          }}
        >
          {THEMES.map((theme) => (
            <li
              key={theme}
              role="option"
              aria-selected={active === theme}
              tabIndex={-1}
              className={`cursor-pointer px-2 py-1 select-none ${active === theme ? "bg-foreground/10" : ""} focus-visible:ring-foreground focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none`}
              onClick={() => apply(theme)}
              onFocus={() => setActive(theme)}
            >
              {labels[theme]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
