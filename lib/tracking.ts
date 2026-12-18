/** How features, test cases and bugs are named and coloured (requirements §5, brand guide §2.3). */

import type { BadgeTone } from "@/components/ui/badge";
import type {
  BugAction,
  BugStatus,
  FeatureStatus,
  FoundBy,
  Priority,
  Severity,
  TestKind,
  TestResult,
} from "@/types";

type Labels<Key extends string> = Record<Key, { label: string; tone: BadgeTone }>;

/** The keys of one of the lists below, typed, in the order shown. */
export const keysOf = <Key extends string>(record: Record<Key, unknown>) =>
  Object.keys(record) as [Key, ...Key[]];

/** The board's columns, left to right (FR-FEA-1). */
export const FEATURE_STATUSES: Labels<FeatureStatus> = {
  REQUESTED: { label: "Requested", tone: "neutral" },
  IN_PROGRESS: { label: "In progress", tone: "info" },
  IN_QA: { label: "In QA", tone: "warn" },
  DONE: { label: "Done", tone: "success" },
};

export const PRIORITIES: Labels<Priority> = {
  HIGH: { label: "High", tone: "error" },
  MEDIUM: { label: "Medium", tone: "warn" },
  LOW: { label: "Low", tone: "neutral" },
};

export const TEST_KINDS: Record<TestKind, string> = {
  AUTOMATED: "Automated",
  AI: "AI",
  MANUAL: "Manual",
};

export const TEST_RESULTS: Labels<TestResult> = {
  NOT_RUN: { label: "Not run", tone: "neutral" },
  PASS: { label: "Pass", tone: "success" },
  FAIL: { label: "Fail", tone: "error" },
  BLOCKED: { label: "Blocked", tone: "warn" },
};

export const SEVERITIES: Labels<Severity> = {
  CRITICAL: { label: "Critical", tone: "error" },
  HIGH: { label: "High", tone: "warn" },
  MEDIUM: { label: "Medium", tone: "info" },
  LOW: { label: "Low", tone: "neutral" },
};

export const FOUND_BY: Record<FoundBy, string> = {
  AUTOMATED_TEST: "Automated test",
  AI_CHECK: "AI check",
  INTERNAL_REVIEW: "Internal review",
  CLIENT: "Client",
};

export const BUG_STATUSES: Labels<BugStatus> = {
  OPEN: { label: "Open", tone: "info" },
  FIXING: { label: "Fixing", tone: "warn" },
  FIXED: { label: "Fixed", tone: "violet" },
  VERIFIED: { label: "Verified", tone: "success" },
};

/** The next steps from each status (FR-BUG-4). */
export const BUG_STEPS: Record<BugStatus, { action: BugAction; label: string }[]> = {
  OPEN: [{ action: "start", label: "Start fix" }],
  FIXING: [{ action: "fixed", label: "Mark fixed" }],
  FIXED: [
    { action: "verify", label: "Verify fix" },
    { action: "reopen", label: "Reopen" },
  ],
  VERIFIED: [],
};

export const featureCode = (item: { num: number }) => `F-${item.num}`;
export const testCode = (item: { num: number }) => `T-${item.num}`;
export const bugCode = (item: { num: number }) => `B-${item.num}`;

/** What a card says about its tests, and in which colour (FR-FEA-2). */
export function testSummary({
  total,
  passed,
  failed,
}: Record<"total" | "passed" | "failed", number>) {
  if (total === 0) return { text: "No tests", className: "text-amber-800" };
  return {
    text: `${passed}/${total} tests pass`,
    className: failed ? "text-rose-700" : passed === total ? "text-emerald-700" : "text-gra-ink-2",
  };
}
