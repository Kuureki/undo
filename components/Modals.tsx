"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_SECS, MIN_SECS } from "@/lib/config";
import type { ToastKind } from "@/lib/toast";
import { Modal } from "./Modal";

export type ModalKind = "duration" | "reset-bests";

interface Props {
  open: boolean;
  kind: ModalKind | null;
  secs: number;
  onClose: () => void;
  onApplyDuration: (secs: number) => void;
  onResetBests: () => void;
  onToast: (message: string, kind?: ToastKind) => void;
}

export function GameModal({
  open,
  kind,
  secs,
  onClose,
  onApplyDuration,
  onResetBests,
  onToast,
}: Props) {
  const title = kind === "reset-bests" ? "Reset personal bests?" : "Custom duration";
  return (
    <Modal open={open} title={title} onClose={onClose}>
      {kind === "duration" ? (
        <DurationForm secs={secs} onClose={onClose} onApply={onApplyDuration} onToast={onToast} />
      ) : null}
      {kind === "reset-bests" ? <ResetBestsBody onClose={onClose} onReset={onResetBests} /> : null}
    </Modal>
  );
}

function DurationForm({
  secs,
  onClose,
  onApply,
  onToast,
}: {
  secs: number;
  onClose: () => void;
  onApply: (secs: number) => void;
  onToast: (message: string, kind?: ToastKind) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(String(secs));

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const val = Math.round(Number(value));
        if (!Number.isFinite(val) || val < MIN_SECS || val > MAX_SECS) {
          onToast(`Duration must be ${MIN_SECS}–${MAX_SECS} seconds`, "error");
          inputRef.current?.focus();
          return;
        }
        onApply(val);
      }}
    >
      <p className="text-xs text-[var(--dim)]">
        Enter a run duration between {MIN_SECS} and {MAX_SECS} seconds.
      </p>
      <input
        ref={inputRef}
        type="number"
        min={MIN_SECS}
        max={MAX_SECS}
        value={value}
        data-autofocus
        onChange={(e) => setValue(e.target.value)}
        className="w-full rounded-lg border border-[var(--muted)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] tabular-nums"
      />
      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-md px-3 py-1.5 text-xs text-[var(--dim)] hover:bg-[var(--surface-hi)] hover:text-[var(--text)]"
        >
          cancel
        </button>
        <button
          type="submit"
          className="cursor-pointer rounded-md bg-[var(--accent)] px-3.5 py-1.5 text-xs font-medium text-[var(--bg)]"
        >
          apply
        </button>
      </div>
    </form>
  );
}

function ResetBestsBody({ onClose, onReset }: { onClose: () => void; onReset: () => void }) {
  return (
    <>
      <p className="text-xs leading-relaxed text-[var(--dim)]">
        This clears all locally saved personal best scores across every mode and modifier
        combination.
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-md px-3 py-1.5 text-xs text-[var(--dim)] hover:bg-[var(--surface-hi)] hover:text-[var(--text)]"
        >
          cancel
        </button>
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer rounded-md bg-[var(--error)] px-3.5 py-1.5 text-xs font-medium text-white"
        >
          reset all
        </button>
      </div>
    </>
  );
}
