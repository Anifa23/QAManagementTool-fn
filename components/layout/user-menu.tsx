"use client";

import { useState } from "react";
import { useMe } from "@/hooks/use-me";
import { DEPARTMENTS } from "@/lib/constants";
import { leave } from "@/lib/leave";
import { AccountDialog } from "./account-dialog";

function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (words[0][0] + last).toUpperCase();
}

/** Who is signed in, their account, and the way out (FR-NAV-5). */
export function UserMenu() {
  const { data: me } = useMe();
  const [leaving, setLeaving] = useState(false);
  const [open, setOpen] = useState(false);

  async function signOut() {
    setLeaving(true);
    try {
      await leave("signedOut");
    } catch {
      setLeaving(false);
    }
  }

  return (
    <div className="flex items-center gap-2.5">
      {me && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 rounded-full pr-2 text-left hover:bg-gra-wash"
        >
          <span
            aria-hidden="true"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gra-wash text-sm font-semibold text-gra-navy"
          >
            {initials(me.name)}
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-medium text-gra-ink">{me.name}</span>
            <span className="block text-xs text-gra-ink-2">{DEPARTMENTS[me.department].label}</span>
            <span className="sr-only">Your account</span>
          </span>
        </button>
      )}
      <button type="button" className="btn-secondary" onClick={signOut} disabled={leaving}>
        Sign out
      </button>
      {me && <AccountDialog open={open} onClose={() => setOpen(false)} me={me} />}
    </div>
  );
}
