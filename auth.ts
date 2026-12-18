import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { SignInProblem } from "@/lib/sign-in-errors";
import { API_ORIGIN } from "@/lib/site";

declare module "next-auth" {
  interface User {
    sessionKey?: string;
  }
  interface Session {
    sessionKey?: string;
  }
}

/** Why a sign-in was refused. The sign-in form turns `code` into a message. */
export class SignInRefused extends CredentialsSignin {
  constructor(readonly code: SignInProblem) {
    super(code);
  }
}

interface SignedIn {
  user: { id: string; email: string; name: string };
  sessionKey: string;
}

/** The API checks the password, limits the number of tries and logs the sign-in. */
async function checkPassword(email: unknown, password: unknown): Promise<SignedIn> {
  let res: Response;
  try {
    res = await fetch(`${API_ORIGIN}/api/v1/auth/sign-in`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error("Sign-in: the API could not be reached.", error);
    throw new SignInRefused("unavailable");
  }
  if (res.ok) return (await res.json()) as SignedIn;
  if (res.status === 400 || res.status === 401) throw new SignInRefused("wrong");
  if (res.status === 429) throw new SignInRefused("too_many");
  console.error(`Sign-in: the API answered ${res.status}.`);
  throw new SignInRefused("unavailable");
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: { email: {}, password: { type: "password" } },
      async authorize({ email, password }) {
        const { user, sessionKey } = await checkPassword(email, password);
        return { id: user.id, email: user.email, name: user.name, sessionKey };
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  pages: { signIn: "/sign-in", error: "/sign-in" },
  callbacks: {
    // The key goes from sign-in to the cookie, and from there into each API
    // token. The API refuses it once the password has changed.
    jwt({ token, user }) {
      if (user) token.sessionKey = user.sessionKey;
      return token;
    },
    session({ session, token }) {
      if (typeof token.sessionKey === "string") session.sessionKey = token.sessionKey;
      return session;
    },
  },
});
