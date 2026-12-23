"use client";

interface Props {
  visible: boolean;
  onDuck: (active: boolean) => void;
  onJumpDown: () => void;
  onJumpUp: () => void;
  onPauseToggle: () => void;
}

export function TouchControls({ visible, onDuck, onJumpDown, onJumpUp, onPauseToggle }: Props) {
  return (
    <div
      id="touchControls"
      className={`touch-pad mx-auto mt-4 grid max-w-[440px] grid-cols-[1fr_auto_1fr] gap-2.5 ${visible ? "" : "hidden"}`}
    >
      <button
        id="tDuck"
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          onDuck(true);
        }}
        onPointerUp={() => onDuck(false)}
        onPointerCancel={() => onDuck(false)}
        onPointerLeave={() => onDuck(false)}
        className="h-14 cursor-pointer rounded-xl border border-[var(--muted)]/40 bg-[var(--surface)] text-sm font-medium text-[var(--text)] active:bg-[var(--surface-hi)]"
      >
        ↓ duck
      </button>
      <button
        id="tPause"
        type="button"
        aria-label="Pause or resume"
        onClick={(e) => {
          if (e.detail) e.currentTarget.blur();
          onPauseToggle();
        }}
        className="h-14 cursor-pointer rounded-xl border border-[var(--muted)]/40 bg-[var(--surface)] px-4 text-xs text-[var(--dim)] active:bg-[var(--surface-hi)]"
      >
        ⏸
      </button>
      <button
        id="tJump"
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          onJumpDown();
        }}
        onPointerUp={onJumpUp}
        onPointerCancel={onJumpUp}
        className="h-14 cursor-pointer rounded-xl border border-[var(--muted)]/40 bg-[var(--surface)] text-sm font-medium text-[var(--accent)] active:bg-[var(--accent)] active:text-[var(--bg)]"
      >
        ↑ jump
      </button>
    </div>
  );
}
