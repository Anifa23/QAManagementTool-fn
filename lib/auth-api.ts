import { API_ORIGIN } from "./site";

/**
 * Calls the API from this app's server, for someone who has no session yet.
 * Returns null when the API couldn't be reached.
 */
export async function postToAuthApi(
  path: "sign-in" | "sign-up",
  body: unknown,
): Promise<Response | null> {
  try {
    return await fetch(`${API_ORIGIN}/api/v1/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error(`The API could not be reached for ${path}.`, error);
    return null;
  }
}
