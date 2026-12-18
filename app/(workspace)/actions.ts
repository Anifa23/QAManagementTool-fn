"use server";

import { signOut } from "@/auth";

/** Ends the session. The caller then reloads the page: see UserMenu. */
export async function endSession() {
  await signOut({ redirect: false });
}
