import { describe, expect, it } from "vitest";
import { safeNext, withNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps a path on this site, with its query", () => {
    expect(safeNext("/p/123/bugs?dept=DESIGN")).toBe("/p/123/bugs?dept=DESIGN");
  });

  it.each([
    "https://evil.example.com",
    "//evil.example.com",
    "/\\evil.example.com",
    "/\t/evil.example.com",
    "javascript:alert(1)",
    "p/123",
    "",
  ])("refuses %j", (value) => {
    expect(safeNext(value)).toBeNull();
  });

  it("refuses a missing or repeated value", () => {
    expect(safeNext(undefined)).toBeNull();
    expect(safeNext(["/a", "/b"])).toBeNull();
  });
});

it("withNext: remembers where the person was going, unless it is the home page", () => {
  expect(withNext("/sign-up", "/")).toBe("/sign-up");
  const link = withNext("/sign-up", "/p/123/bugs?dept=DESIGN");
  expect(new URL(link, "http://x").searchParams.get("next")).toBe("/p/123/bugs?dept=DESIGN");
});
