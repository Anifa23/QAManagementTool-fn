"use client";

import { ActionButton } from "@/components/ui/action-button";
import { Notice } from "@/components/ui/notice";
import { useRecordResult } from "@/hooks/use-tracking";
import { errorMessage } from "@/lib/api";
import { TEST_RESULTS, testCode } from "@/lib/tracking";
import type { BugDraft, TestCase } from "@/types";

interface ResultButtonsProps {
  testCase: TestCase;
  /** A Fail comes back with a bug to log (BR-TST-2). */
  onFail: (draft: BugDraft) => void;
}

/** Pass, Fail and Blocked, for tests a person runs (FR-TST-3). */
export function ResultButtons({ testCase, onFail }: ResultButtonsProps) {
  const record = useRecordResult(testCase.projectId, testCase.id, ({ bugDraft }) => {
    if (bugDraft) onFail(bugDraft);
  });

  if (testCase.hasScript) {
    return <p className="text-xs text-gra-ink-2">Has a script. Running scripts comes later.</p>;
  }
  return (
    <div className="space-y-1.5">
      <div
        role="group"
        aria-label={`Record a result for ${testCode(testCase)}`}
        className="flex flex-wrap gap-1.5"
      >
        {(["PASS", "FAIL", "BLOCKED"] as const).map((result) => (
          <ActionButton key={result} busy={record.isPending} onClick={() => record.mutate(result)}>
            {TEST_RESULTS[result].label}
          </ActionButton>
        ))}
      </div>
      {testCase.kind === "AUTOMATED" && (
        <p className="text-xs text-gra-ink-2">No script yet, runs in CI</p>
      )}
      {record.isError && <Notice tone="error">{errorMessage(record.error)}</Notice>}
    </div>
  );
}
