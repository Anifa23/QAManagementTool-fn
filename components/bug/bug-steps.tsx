"use client";

import { useRef } from "react";
import { ActionButton } from "@/components/ui/action-button";
import { Notice } from "@/components/ui/notice";
import { useMe } from "@/hooks/use-me";
import { useBugStep } from "@/hooks/use-tracking";
import { errorMessage } from "@/lib/api";
import { BUG_STEPS, bugCode } from "@/lib/tracking";
import type { Bug } from "@/types";

/** The next steps for a bug (FR-BUG-4). The API has the final say on who may take them. */
export function BugSteps({ bug }: { bug: Bug }) {
  const { data: me } = useMe();
  const group = useRef<HTMLDivElement>(null);
  // The button that was pressed is replaced by the next step's. Keep the
  // keyboard focus here, not on the new button, so a double click can't take
  // two steps at once.
  const step = useBugStep(bug.projectId, bug.id, () => group.current?.focus());

  // BR-BUG-1
  const fixedByMe = bug.status === "FIXED" && me !== undefined && bug.fixedBy?.id === me.id;
  const steps = BUG_STEPS[bug.status].filter(({ action }) => action !== "verify" || !fixedByMe);

  return (
    <div className="space-y-1.5">
      <div
        ref={group}
        role="group"
        tabIndex={-1}
        aria-label={`Next steps for ${bugCode(bug)}`}
        className="flex flex-wrap gap-1.5 rounded-sm"
      >
        {steps.map(({ action, label }) => (
          <ActionButton key={action} busy={step.isPending} onClick={() => step.mutate(action)}>
            {label}
          </ActionButton>
        ))}
      </div>
      {fixedByMe && (
        <p className="text-xs text-gra-ink-2">You fixed this, so someone else verifies it.</p>
      )}
      {bug.status === "VERIFIED" && bug.verifiedBy && (
        <p className="text-xs text-gra-ink-2">Verified by {bug.verifiedBy.name}</p>
      )}
      {step.isError && <Notice tone="error">{errorMessage(step.error)}</Notice>}
    </div>
  );
}
