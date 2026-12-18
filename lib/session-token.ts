/**
 * The short-lived API token, kept in memory only: never in localStorage or a
 * readable cookie, where a script injected into the page could find it later.
 * The sign-in itself lives in an httpOnly cookie that only the server reads.
 */

interface ApiToken {
  token: string;
  /** Milliseconds since 1970. */
  expiresAt: number;
}

/** Replace a token this long before it runs out, so it can't expire mid-request. */
const EARLY_MS = 60_000;

let current: ApiToken | null = null;
let pending: Promise<ApiToken> | null = null;

export function clearApiToken(): void {
  current = null;
}

export async function getApiToken(): Promise<string> {
  if (current && current.expiresAt - EARLY_MS > Date.now()) return current.token;
  // Several requests often start together: share one token request between them.
  pending ??= requestToken().finally(() => {
    pending = null;
  });
  current = await pending;
  return current.token;
}

async function requestToken(): Promise<ApiToken> {
  const res = await fetch("/api/token", { cache: "no-store" });
  if (res.status === 401) {
    const here = window.location.pathname + window.location.search;
    // A full page load on purpose: it drops any cached data along with the session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/sign-in?next=${encodeURIComponent(here)}`);
    throw new Error("The session has ended.");
  }
  if (!res.ok) throw new Error(`The token request failed with ${res.status}.`);
  return (await res.json()) as ApiToken;
}
