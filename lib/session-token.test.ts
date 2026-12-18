import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearApiToken, getApiToken } from "./session-token";

const MINUTE = 60_000;

function stubTokens(...lifetimes: number[]) {
  const fetchMock = vi.fn();
  lifetimes.forEach((lifetime, i) =>
    fetchMock.mockResolvedValueOnce(
      Response.json({ token: `token-${i + 1}`, expiresAt: Date.now() + lifetime }),
    ),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("getApiToken", () => {
  beforeEach(() => clearApiToken());

  it("shares one request between calls that start together, then reuses the token", async () => {
    const fetchMock = stubTokens(15 * MINUTE);
    expect(await Promise.all([getApiToken(), getApiToken()])).toEqual(["token-1", "token-1"]);
    expect(await getApiToken()).toBe("token-1");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("replaces a token that is about to run out", async () => {
    stubTokens(MINUTE / 2, 15 * MINUTE);
    expect(await getApiToken()).toBe("token-1");
    expect(await getApiToken()).toBe("token-2");
  });

  it("asks again after a failed request", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("offline"))
      .mockResolvedValueOnce(
        Response.json({ token: "token-1", expiresAt: Date.now() + 15 * MINUTE }),
      );
    vi.stubGlobal("fetch", fetchMock);
    await expect(getApiToken()).rejects.toThrow("offline");
    expect(await getApiToken()).toBe("token-1");
  });
});
