import { expect, it } from "vitest";
import { signInMessage } from "./sign-in-errors";

it("explains why a sign-in was refused, and never shows a code it doesn't know", () => {
  expect(signInMessage("wrong")).toMatch(/don't match/);
  expect(signInMessage("too_many")).toMatch(/15 minutes/);
  for (const code of [undefined, "credentials", "toString", "<script>"]) {
    expect(signInMessage(code)).toBe(
      "We couldn't check your account just now. Please try again in a minute.",
    );
  }
});
