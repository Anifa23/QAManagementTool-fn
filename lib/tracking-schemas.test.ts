import { describe, expect, it } from "vitest";
import {
  bugSchema,
  matchesBugFilter,
  toBugBody,
  toFeatureBody,
  toTestCaseBody,
  type BugForm,
} from "./tracking-schemas";
import { testSummary } from "./tracking";

const bug: BugForm = {
  title: "Ordered after closing",
  details: "",
  featureId: "",
  severity: "MEDIUM",
  foundBy: "INTERNAL_REVIEW",
  assigneeId: "",
  testId: "",
  checkFrom: "new",
  regressionTestId: "",
  newCheck: { title: "", kind: "MANUAL", steps: "", expected: "", code: "" },
  standardLine: "",
};
const problems = (form: BugForm) =>
  bugSchema.safeParse(form).error?.issues.map((issue) => issue.path.join(".")) ?? [];

describe("the bug form", () => {
  it("BR-BUG-4: a client bug needs a new check or a linked one", () => {
    expect(problems(bug)).toEqual([]);
    const client: BugForm = { ...bug, foundBy: "CLIENT" };
    expect(problems(client)).toEqual(["newCheck.title"]);
    expect(problems({ ...client, checkFrom: "existing" })).toEqual(["regressionTestId"]);
    expect(problems({ ...client, checkFrom: "existing", regressionTestId: "t1" })).toEqual([]);
  });

  it("sends the check and the standard line only for a client bug", () => {
    const form: BugForm = {
      ...bug,
      newCheck: { ...bug.newCheck, title: "Closed at 21:00", steps: "Order at 21:00" },
      standardLine: "Test opening hours",
    };
    expect(toBugBody(form)).toEqual({
      title: "Ordered after closing",
      details: "",
      severity: "MEDIUM",
      foundBy: "INTERNAL_REVIEW",
      featureId: null,
      assigneeId: null,
      testId: null,
    });
    expect(toBugBody({ ...form, foundBy: "CLIENT" })).toMatchObject({
      regressionTest: { title: "Closed at 21:00", kind: "MANUAL", steps: "Order at 21:00" },
      standardLine: "Test opening hours",
    });
    const linked = toBugBody({
      ...form,
      foundBy: "CLIENT",
      checkFrom: "existing",
      regressionTestId: "t1",
    });
    expect(linked).toMatchObject({ regressionTestId: "t1" });
    expect(linked).not.toHaveProperty("regressionTest");
  });
});

it("the test form sends the script or the steps, depending on the kind", () => {
  const form = { title: "T", featureId: "f1", steps: "s", expected: "e", code: "c" };
  expect(toTestCaseBody({ ...form, kind: "AUTOMATED" })).toEqual({
    title: "T",
    kind: "AUTOMATED",
    code: "c",
    featureId: "f1",
  });
  expect(toTestCaseBody({ ...form, kind: "AI" })).toEqual({
    title: "T",
    kind: "AI",
    steps: "s",
    expected: "e",
    featureId: "f1",
  });
});

it("the feature form turns lines into acceptance criteria", () => {
  const body = toFeatureBody({
    title: "T",
    description: "",
    acceptance: "Closed at 21:00\n\n  Open at 08:00 \n",
    status: "REQUESTED",
    priority: "MEDIUM",
    requirementSources: [{ kind: "EMAIL", subject: "Opening hours", reference: "" }],
    ownerId: "",
    openQuestion: "",
  });
  expect(body).toMatchObject({ acceptance: ["Closed at 21:00", "Open at 08:00"], ownerId: null });
});

it("FR-FEA-2: sums up a feature's tests", () => {
  expect(testSummary({ total: 0, passed: 0, failed: 0 })).toEqual({
    text: "No tests",
    className: "text-amber-800",
  });
  expect(testSummary({ total: 3, passed: 2, failed: 1 })).toEqual({
    text: "2/3 tests pass",
    className: "text-rose-700",
  });
  expect(testSummary({ total: 2, passed: 2, failed: 0 }).className).toBe("text-emerald-700");
  // Some haven't been run: neither good nor bad yet.
  expect(testSummary({ total: 2, passed: 1, failed: 0 }).className).toBe("text-gra-ink-2");
});

it("FR-BUG-2: open means not verified yet", () => {
  const fixed = { status: "FIXED", foundBy: "CLIENT" } as const;
  const verified = { status: "VERIFIED", foundBy: "INTERNAL_REVIEW" } as const;
  expect([fixed, verified].map((item) => matchesBugFilter(item, "open"))).toEqual([true, false]);
  expect([fixed, verified].map((item) => matchesBugFilter(item, "client"))).toEqual([true, false]);
  expect([fixed, verified].map((item) => matchesBugFilter(item, "all"))).toEqual([true, true]);
});
