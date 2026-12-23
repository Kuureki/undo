"use client";

import { useEffect, useRef, type ReactNode } from "react";

function getFocusable(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ open, title, onClose, children }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    prevFocusRef.current = document.activeElement;
    const raf = requestAnimationFrame(() => {
      const card = cardRef.current;
      const target = card?.querySelector<HTMLElement>("[data-autofocus]") ?? getFocusable(card)[0];
      target?.focus();
    });
    return () => {
      cancelAnimationFrame(raf);
      const prev = prevFocusRef.current;
      if (prev instanceof HTMLElement) prev.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.code !== "Tab") return;
      const focusable = getFocusable(cardRef.current);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <div
      id="modalBackdrop"
      className={`overlay-backdrop fixed inset-0 z-50 flex items-center justify-center px-4 ${open ? "" : "hidden"}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        id="modalCard"
        className="w-full max-w-[400px] rounded-xl border border-[var(--muted)]/60 bg-[var(--surface)] p-5 shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="modalTitle" className="text-base font-medium text-[var(--text)]">
            {title}
          </h2>
          <button
            id="modalCloseBtn"
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--dim)] hover:bg-[var(--surface-hi)] hover:text-[var(--text)]"
          >
            ✕
          </button>
        </div>
        <div id="modalBody" className="text-sm text-[var(--dim)]">
          {children}
        </div>
      </div>
    </div>
  );
}
