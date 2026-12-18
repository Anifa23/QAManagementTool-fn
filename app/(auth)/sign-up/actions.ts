"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { postToAuthApi } from "@/lib/auth-api";
import { safeNext } from "@/lib/safe-next";
import { signUpSchema } from "@/lib/sign-up-schema";
import type { ApiErrorBody } from "@/types";

const UNAVAILABLE = "We couldn't create your account just now. Please try again in a minute.";

/** Creates the account and signs the person in. Returns what is wrong, if anything. */
export async function createAccount(
  _previous: string | null,
  formData: FormData,
): Promise<string | null> {
  const form = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!form.success) return form.error.issues[0].message;

  const { name, email, department, jobTitle, password } = form.data;
  const res = await postToAuthApi("sign-up", { name, email, department, jobTitle, password });
  if (!res?.ok) return refusal(res);

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: safeNext(formData.get("next")?.toString()) ?? "/",
    });
  } catch (error) {
    // A successful sign-in throws too: a redirect, which has to pass through.
    if (!(error instanceof AuthError)) throw error;
    // The account exists now, so sending this form again would only be refused.
    redirect("/sign-in?accountCreated=1");
  }
  return null;
}

/** The API explains its refusals in plain words. */
async function refusal(res: Response | null): Promise<string> {
  const body: Partial<ApiErrorBody> | null = res && (await res.json().catch(() => null));
  return body?.details?.[0]?.message ?? body?.message ?? UNAVAILABLE;
}
