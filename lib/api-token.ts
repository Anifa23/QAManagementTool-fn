import { SignJWT } from "jose";

/**
 * Signs the token the API accepts. Server only: it uses AUTH_SECRET.
 * The contract is mirrored in the API's src/auth/auth.constants.ts.
 */
const TOKEN_MINUTES = 15;

export async function signApiToken(email: string, sessionKey: string | undefined) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set. Copy .env.example to .env.local.");

  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + TOKEN_MINUTES * 60;
  const token = await new SignJWT({ email, sessionKey })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer("second-look-web")
    .setAudience("second-look-api")
    .setIssuedAt(issuedAt)
    .setExpirationTime(expiresAt)
    .sign(new TextEncoder().encode(secret));
  return { token, expiresAt: expiresAt * 1000 };
}
