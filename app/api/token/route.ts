import { auth } from "@/auth";
import { signApiToken } from "@/lib/api-token";

/** Swaps the sign-in cookie for a short-lived API token. See lib/session-token.ts. */
export async function GET() {
  const session = await auth();
  const headers = { "Cache-Control": "no-store" };
  if (!session?.user?.email) {
    return Response.json({ message: "Please sign in to continue." }, { status: 401, headers });
  }
  return Response.json(await signApiToken(session.user.email, session.sessionKey), { headers });
}
