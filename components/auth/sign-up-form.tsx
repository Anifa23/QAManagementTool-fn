"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { startTransition, useActionState } from "react";
import { useForm } from "react-hook-form";
import { createAccount } from "@/app/(auth)/sign-up/actions";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { SelectField } from "@/components/ui/select-field";
import { DEPARTMENTS } from "@/lib/constants";
import { labelOptions } from "@/lib/options";
import { NEW_PASSWORD_HINT } from "@/lib/password-schema";
import { withNext } from "@/lib/safe-next";
import { signUpSchema, type SignUpValues } from "@/lib/sign-up-schema";

const DEPARTMENT_OPTIONS = [{ value: "", label: "Choose one" }, ...labelOptions(DEPARTMENTS)];

export function SignUpForm({ next }: { next: string }) {
  const [problem, action, pending] = useActionState(createAccount, null);
  const { register, handleSubmit, formState } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
  });
  const { errors } = formState;
  // From top to bottom: the cursor moves to the first of these with a problem.
  const input = {
    name: register("name"),
    email: register("email"),
    department: register("department"),
    jobTitle: register("jobTitle"),
    password: register("password"),
    repeated: register("repeated"),
  };

  // Sent from here, not by `action`, so that a refusal doesn't empty the form.
  const send = handleSubmit((_values, event) => {
    const form = new FormData(event?.target);
    startTransition(() => action(form));
  });

  return (
    // `action` is for someone who presses the button before the page is ready:
    // without it, the browser would put their password in the address.
    <form action={action} onSubmit={send} noValidate className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label="Your name" error={errors.name?.message}>
        {(field) => <input {...field} {...input.name} className="input" autoComplete="name" />}
      </Field>
      <Field label="Email" hint="Your work email." error={errors.email?.message}>
        {(field) => (
          <input
            {...field}
            {...input.email}
            type="email"
            className="input"
            autoComplete="username"
          />
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Department"
          options={DEPARTMENT_OPTIONS}
          error={errors.department?.message}
          {...input.department}
        />
        <Field label="Job title" error={errors.jobTitle?.message}>
          {(field) => (
            <input
              {...field}
              {...input.jobTitle}
              className="input"
              autoComplete="organization-title"
            />
          )}
        </Field>
      </div>
      <Field label="Password" hint={NEW_PASSWORD_HINT} error={errors.password?.message}>
        {(field) => (
          <input
            {...field}
            {...input.password}
            type="password"
            className="input"
            autoComplete="new-password"
          />
        )}
      </Field>
      <Field label="Password again" error={errors.repeated?.message}>
        {(field) => (
          <input
            {...field}
            {...input.repeated}
            type="password"
            className="input"
            autoComplete="new-password"
          />
        )}
      </Field>
      {/* Next to the button: on a phone, the top of this form is out of sight by now. */}
      {problem && <Notice tone="error">{problem}</Notice>}
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Creating your account…" : "Create account"}
      </button>
      <p className="text-center text-sm text-gra-ink-2">
        Already have an account?{" "}
        <Link href={withNext("/sign-in", next)} className="link">
          Sign in
        </Link>
      </p>
    </form>
  );
}
