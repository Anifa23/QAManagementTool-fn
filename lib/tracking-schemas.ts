/**
 * The feature, test case and bug forms, and what each one sends. The API
 * applies the same limits. In a form, "" in a select means "none".
 */

import { z } from "zod";
import type { FeatureStatus } from "@/types";
import { requirementSourcesSchema } from "./requirement-sources";
import {
  BUG_STATUSES,
  FEATURE_STATUSES,
  FOUND_BY,
  PRIORITIES,
  SEVERITIES,
  TEST_KINDS,
  keysOf,
} from "./tracking";

const title = (missing: string) =>
  z.string().trim().min(1, missing).max(200, "Use 200 characters or fewer.");
const text = (max = 20_000) =>
  z
    .string()
    .trim()
    .max(max, `Use ${max.toLocaleString("en-US")} characters or fewer.`);

/** FR-FEA-3 */
export const featureSchema = z.object({
  title: title("Enter a title for the feature."),
  description: text(),
  /** One criterion per line. */
  acceptance: z.string(),
  status: z.enum(keysOf(FEATURE_STATUSES)),
  priority: z.enum(keysOf(PRIORITIES)),
  requirementSources: requirementSourcesSchema,
  ownerId: z.string(),
  openQuestion: text(2000),
});
export type FeatureForm = z.infer<typeof featureSchema>;

export function toFeatureBody({ acceptance, ownerId, ...form }: FeatureForm) {
  return {
    ...form,
    acceptance: acceptance
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    ownerId: ownerId || null,
  };
}
export type FeatureBody = ReturnType<typeof toFeatureBody>;
export type FeatureChange = Partial<FeatureBody> | { status: FeatureStatus };

const check = {
  kind: z.enum(keysOf(TEST_KINDS)),
  steps: text(),
  expected: text(),
  code: text(40_000),
};

/** FR-TST-7 */
export const testCaseSchema = z.object({
  title: title("Enter a title for the test case."),
  featureId: z.string(),
  ...check,
});
export type TestCaseForm = z.infer<typeof testCaseSchema>;

/**
 * Sends only the fields the form shows for this kind. The others stay as they
 * were, so trying another kind and going back loses nothing.
 */
function toCheckBody(form: Omit<TestCaseForm, "featureId">) {
  const { title, kind, steps, expected, code } = form;
  return kind === "AUTOMATED" ? { title, kind, code } : { title, kind, steps, expected };
}

export function toTestCaseBody({ featureId, ...form }: TestCaseForm) {
  return { ...toCheckBody(form), featureId: featureId || null };
}
export type TestCaseBody = ReturnType<typeof toTestCaseBody>;

/** FR-BUG-3, and FR-BUG-5 for bugs a client found. */
export const bugSchema = z
  .object({
    title: title("Say what went wrong."),
    details: text(),
    featureId: z.string(),
    severity: z.enum(keysOf(SEVERITIES)),
    foundBy: z.enum(keysOf(FOUND_BY)),
    assigneeId: z.string(),
    testId: z.string(),
    /** Whether the regression test is a new one or one that exists (BR-BUG-4). */
    checkFrom: z.enum(["new", "existing"]),
    regressionTestId: z.string(),
    newCheck: z.object({
      title: z.string().trim().max(200, "Use 200 characters or fewer."),
      ...check,
    }),
    standardLine: text(300),
  })
  .superRefine((form, context) => {
    if (form.foundBy !== "CLIENT") return;
    if (form.checkFrom === "new" && !form.newCheck.title) {
      context.addIssue({
        code: "custom",
        path: ["newCheck", "title"],
        message: "Name the check that stops this happening again.",
      });
    }
    if (form.checkFrom === "existing" && !form.regressionTestId) {
      context.addIssue({
        code: "custom",
        path: ["regressionTestId"],
        message: "Choose the test case that stops this happening again.",
      });
    }
  });
export type BugForm = z.infer<typeof bugSchema>;

export function toBugBody(form: BugForm) {
  const { title, details, severity, foundBy } = form;
  const body = {
    title,
    details,
    severity,
    foundBy,
    featureId: form.featureId || null,
    assigneeId: form.assigneeId || null,
    testId: form.testId || null,
  };
  // What was typed in the client section doesn't count for any other bug.
  if (foundBy !== "CLIENT") return body;
  return {
    ...body,
    ...(form.checkFrom === "new"
      ? { regressionTest: toCheckBody(form.newCheck) }
      : { regressionTestId: form.regressionTestId }),
    standardLine: form.standardLine || undefined,
  };
}
export type BugBody = ReturnType<typeof toBugBody>;

/** The bug list's filters (FR-BUG-2). */
export const BUG_FILTERS = {
  open: "Open",
  client: "Found by a client",
  all: "All",
} as const;
export type BugFilter = keyof typeof BUG_FILTERS;

export function matchesBugFilter(
  bug: { status: keyof typeof BUG_STATUSES; foundBy: keyof typeof FOUND_BY },
  filter: BugFilter,
) {
  if (filter === "open") return bug.status !== "VERIFIED";
  return filter === "all" || bug.foundBy === "CLIENT";
}
