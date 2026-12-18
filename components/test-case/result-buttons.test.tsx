import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useRecordResult } from "@/hooks/use-tracking";
import type { RecordedResult, TestCase } from "@/types";
import { ResultButtons } from "./result-buttons";

vi.mock("@/hooks/use-tracking", () => ({ useRecordResult: vi.fn() }));

describe("ResultButtons", () => {
  const mutate = vi.fn();
  const onFail = vi.fn();
  beforeEach(() => {
    vi.mocked(useRecordResult).mockReturnValue({ mutate } as unknown as ReturnType<
      typeof useRecordResult
    >);
  });
  const show = (test: Partial<TestCase>) =>
    render(
      <ResultButtons
        testCase={{ id: "t", projectId: "p", num: 1, hasScript: false, ...test } as TestCase}
        onFail={onFail}
      />,
    );

  it("FR-TST-3: manual and AI tests take a result from a person", () => {
    show({ kind: "AI" });
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Pass",
      "Fail",
      "Blocked",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Blocked" }));
    expect(mutate).toHaveBeenCalledWith("BLOCKED");
    expect(screen.queryByText(/runs in CI/)).toBeNull();
  });

  it("FR-TST-3: an automated test takes one only when it has no script", () => {
    const { unmount } = show({ kind: "AUTOMATED" });
    expect(screen.getByText("No script yet, runs in CI")).toBeTruthy();
    expect(screen.getAllByRole("button")).toHaveLength(3);
    unmount();
    show({ kind: "AUTOMATED", hasScript: true });
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("FR-TST-9: hands over the bug to log after a Fail, and only then", () => {
    show({ kind: "MANUAL" });
    const onDone = vi.mocked(useRecordResult).mock.calls[0][2]!;
    onDone({ bugDraft: null } as RecordedResult);
    expect(onFail).not.toHaveBeenCalled();
    const bugDraft = { title: "Fails: T" } as RecordedResult["bugDraft"];
    onDone({ bugDraft } as RecordedResult);
    expect(onFail).toHaveBeenCalledExactlyOnceWith(bugDraft);
  });
});
