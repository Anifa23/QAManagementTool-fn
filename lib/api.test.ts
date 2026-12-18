import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, errorMessage } from "./api";
import { clearApiToken, getApiToken } from "./session-token";

vi.mock("./session-token", () => ({ getApiToken: vi.fn(), clearApiToken: vi.fn() }));

function failedWith(data: unknown): AxiosError {
  const response = { status: 400, data } as AxiosResponse;
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", undefined, undefined, response);
}

describe("errorMessage", () => {
  it("uses the API's own plain-words message", () => {
    const error = failedWith({ message: "T-4 still fails, so B-2 can't be verified yet." });
    expect(errorMessage(error)).toBe("T-4 still fails, so B-2 can't be verified yet.");
  });

  it("says the server couldn't be reached when there is no response", () => {
    expect(errorMessage(new AxiosError("Network Error", "ERR_NETWORK"))).toMatch(
      /couldn't reach the server/,
    );
  });

  it("falls back to a generic message for anything else", () => {
    expect(errorMessage(failedWith("<html>Bad gateway</html>"))).toBe(
      "Something went wrong. Please try again.",
    );
    expect(errorMessage(new Error("boom"))).toBe("Something went wrong. Please try again.");
  });
});

describe("api", () => {
  const sent: string[] = [];

  /** Answers each request with the next status, and notes the token it carried. */
  function answerWith(...statuses: number[]) {
    api.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      sent.push(String(config.headers.Authorization));
      const status = statuses.shift() ?? 200;
      const response = { status, data: {}, config, headers: {}, statusText: "" } as AxiosResponse;
      if (status < 400) return response;
      throw new AxiosError("Refused", "ERR_BAD_REQUEST", config, undefined, response);
    };
  }

  beforeEach(() => {
    sent.length = 0;
    let count = 0;
    vi.mocked(getApiToken).mockImplementation(async () => `token-${++count}`);
  });

  it("gets a fresh token and tries once more when one is refused", async () => {
    answerWith(401, 200);
    expect((await api.get("/me")).status).toBe(200);
    expect(sent).toEqual(["Bearer token-1", "Bearer token-2"]);
    expect(clearApiToken).toHaveBeenCalledTimes(1);
  });

  it("gives up after one retry, so it can't loop", async () => {
    answerWith(401, 401, 401);
    await expect(api.get("/me")).rejects.toThrow("Refused");
    expect(sent).toHaveLength(2);
  });

  it("doesn't retry other refusals", async () => {
    answerWith(403);
    await expect(api.get("/me")).rejects.toThrow("Refused");
    expect(sent).toHaveLength(1);
  });
});
