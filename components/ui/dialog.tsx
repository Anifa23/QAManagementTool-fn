"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/**
 * Built on the browser's own <dialog>, which keeps focus inside, closes on
 * Escape and puts focus back on the button that opened it (brand guide §8).
 * Clicking outside doesn't close it, so a half-filled form isn't lost.
 */
export function Dialog({ open, onClose, title, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      aria-modal="true"
      className={cn(
        "m-auto w-full max-w-lg overflow-y-auto rounded-2xl bg-white text-gra-ink shadow-[0_8px_30px_rgba(0,0,0,.12)] backdrop:bg-black/35",
        // On a phone it sits at the bottom, with only its top corners rounded.
        "max-sm:mb-0 max-sm:max-w-none max-sm:rounded-b-none",
      )}
    >
      <header className="flex items-center justify-between gap-3 border-b border-gra-hair py-2 pr-2 pl-5">
        <h2 className="text-base font-semibold text-gra-deep">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          onClick={() => ref.current?.close()}
          className="inline-flex size-10 items-center justify-center rounded-full text-gra-ink-2 hover:bg-gra-wash hover:text-gra-deep"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>
      {/* Only while open, so a form starts fresh each time. */}
      <div className="px-5 py-4">{open && children}</div>
    </dialog>
  );
}
