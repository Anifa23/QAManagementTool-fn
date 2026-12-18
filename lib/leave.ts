import { endSession } from "@/app/(workspace)/actions";

/**
 * Ends the session and opens the sign-in page. A full page load, not a
 * client-side navigation: it clears this person's token and cached data from
 * memory before anyone else signs in here.
 */
export async function leave(reason?: "signedOut" | "passwordChanged"): Promise<void> {
  await endSession();
  window.location.assign(reason ? `/sign-in?${reason}=1` : "/sign-in");
}
