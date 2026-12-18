"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { signIn } from "@/auth";
import { safeNext } from "@/lib/safe-next";
import { signInMessage } from "@/lib/sign-in-errors";

export interface SignInState {
  /** What was typed, so it doesn't have to be typed again. Never the password. */
  email: string;
  error: string | null;
}

export async function signInWithPassword(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = formData.get("email")?.toString() ?? "";
  try {
    await signIn("credentials", {
      email,
      password: formData.get("password"),
      redirectTo: safeNext(formData.get("next")?.toString()) ?? "/",
    });
  } catch (error) {
    // A successful sign-in throws too: a redirect, which has to pass through.
    if (!(error instanceof AuthError)) throw error;
    return {
      email,
      error: signInMessage(error instanceof CredentialsSignin ? error.code : undefined),
    };
  }
  return { email, error: null };
}
