"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInWithPassword } from "@/app/(auth)/sign-in/actions";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { withNext } from "@/lib/safe-next";

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signInWithPassword, { email: "", error: null });
  return (
    <form action={action} className="space-y-4">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <input type="hidden" name="next" value={next} />
      <Field label="Email">
        {(field) => (
          <input
            {...field}
            name="email"
            type="email"
            required
            className="input"
            autoComplete="username"
            defaultValue={state.email}
          />
        )}
      </Field>
      <Field label="Password">
        {(field) => (
          <input
            {...field}
            name="password"
            type="password"
            required
            className="input"
            autoComplete="current-password"
          />
        )}
      </Field>
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm text-gra-ink-2">
        New here?{" "}
        <Link href={withNext("/sign-up", next)} className="link">
          Create an account
        </Link>
      </p>
      <p className="text-center text-xs text-gra-ink-2">
        Forgot your password? Ask an admin for a new one.
      </p>
    </form>
  );
}
