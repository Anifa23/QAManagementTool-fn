"use client";

import { useState } from "react";
import { errorMessage } from "@/lib/api";
import { Notice } from "./notice";

interface DeleteButtonProps {
  /** For example "Delete bug". */
  label: string;
  /** Names what will happen: "Delete B-2? This can't be undone." */
  question: string;
  onConfirm: () => void;
  pending: boolean;
  error: unknown;
}

/** Deletes after asking first, in place (brand guide §8). */
export function DeleteButton({ label, question, onConfirm, pending, error }: DeleteButtonProps) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className="btn-secondary" onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <div role="group" aria-label={label} className="w-full space-y-3 rounded-xl bg-gra-wash p-3.5">
      <p className="text-sm text-gra-ink">{question}</p>
      {Boolean(error) && <Notice tone="error">{errorMessage(error)}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-danger" disabled={pending} onClick={onConfirm}>
          {pending ? "Deleting…" : label}
        </button>
        {/* Focus starts on the safe answer. */}
        <button type="button" className="btn-secondary" autoFocus onClick={() => setAsking(false)}>
          Keep it
        </button>
      </div>
    </div>
  );
}
