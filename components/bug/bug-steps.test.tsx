import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useMe } from "@/hooks/use-me";
import { useBugStep } from "@/hooks/use-tracking";
import type { Bug } from "@/types";
import { BugSteps } from "./bug-steps";

vi.mock("@/hooks/use-me", () => ({ useMe: vi.fn() }));
vi.mock("@/hooks/use-tracking", () => ({ useBugStep: vi.fn() }));

const habib = { id: "habib", name: "Habib" };
const anifa = { id: "anifa", name: "Anifa" };

describe("BugSteps", () => {
  const mutate = vi.fn();
  const step = (isPending = false) =>
    vi
      .mocked(useBugStep)
      .mockReturnValue({ mutate, isPending } as unknown as ReturnType<typeof useBugStep>);
  beforeEach(() => {
    step();
    vi.mocked(useMe).mockReturnValue({ data: habib } as unknown as ReturnType<typeof useMe>);
  });

  const show = (bug: Partial<Bug>) =>
    render(<BugSteps bug={{ id: "b", projectId: "p", num: 2, ...bug } as Bug} />);
  const buttons = () => screen.queryAllByRole("button").map((button) => button.textContent);

  it.each([
    ["OPEN", ["Start fix"]],
    ["FIXING", ["Mark fixed"]],
    ["FIXED", ["Verify fix", "Reopen"]],
    ["VERIFIED", []],
  ] as const)("FR-BUG-4: the next steps when %s", (status, expected) => {
    show({ status, fixedBy: anifa });
    expect(buttons()).toEqual(expected);
  });

  it("BR-BUG-1: the fixer isn't offered Verify, and is told why", () => {
    show({ status: "FIXED", fixedBy: habib });
    expect(buttons()).toEqual(["Reopen"]);
    expect(screen.getByText(/someone else verifies it/)).toBeTruthy();
  });

  it("takes the step once, and ignores clicks while it works", () => {
    const { unmount } = show({ status: "OPEN" });
    fireEvent.click(screen.getByRole("button", { name: "Start fix" }));
    expect(mutate).toHaveBeenCalledExactlyOnceWith("start");
    unmount();
    step(true);
    show({ status: "OPEN" });
    fireEvent.click(screen.getByRole("button", { name: "Start fix" }));
    expect(mutate).toHaveBeenCalledOnce();
  });
});
