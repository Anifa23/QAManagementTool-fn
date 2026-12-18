// @vitest-environment node
import { jwtVerify } from "jose";
import { afterEach, describe, expect, it, vi } from "vitest";
import { signApiToken } from "./api-token";

describe("signApiToken", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("signs what the API checks: HS256, issuer, audience and a 15-minute life", async () => {
    vi.stubEnv("AUTH_SECRET", "test-secret");
    const { token, expiresAt } = await signApiToken("habib@growrwanda.com", "key-1");
    const { payload } = await jwtVerify(token, new TextEncoder().encode("test-secret"), {
      algorithms: ["HS256"],
      issuer: "second-look-web",
      audience: "second-look-api",
    });
    expect(payload.email).toBe("habib@growrwanda.com");
    expect(payload.sessionKey).toBe("key-1");
    expect(payload.exp! - payload.iat!).toBe(15 * 60);
    expect(expiresAt).toBe(payload.exp! * 1000);
  });

  it("says what is missing when there is no secret", async () => {
    vi.stubEnv("AUTH_SECRET", "");
    await expect(signApiToken("habib@growrwanda.com", "key-1")).rejects.toThrow(/AUTH_SECRET/);
  });
});
