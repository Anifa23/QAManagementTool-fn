import type { ReactNode } from "react";

interface ActionButtonProps {
  /** Work is under way: ignore clicks, but keep the keyboard focus here. */
  busy: boolean;
  onClick: () => void;
  children: ReactNode;
}

/**
 * A small action in a list. While it works it isn't `disabled`, because a
 * disabled button loses focus and sends keyboard users back to the top.
 */
export function ActionButton({ busy, onClick, children }: ActionButtonProps) {
  return (
    <button
      type="button"
      className="btn-secondary aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      aria-disabled={busy}
      onClick={() => !busy && onClick()}
    >
      {children}
    </button>
  );
}
