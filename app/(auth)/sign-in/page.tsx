import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/sign-in-form";
import { CARD_SHADOW } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: { absolute: "Sign in · Grow Rwanda" } };

export default async function SignInPage(props: PageProps<"/sign-in">) {
  const query = await props.searchParams;
  return (
    <section className={`rounded-2xl bg-white px-6 py-6 ${CARD_SHADOW}`}>
      <h1 className="text-2xl font-semibold text-gra-deep">Sign in to Second Look</h1>
      <p className="mt-2 text-sm text-gra-ink-2">
        Everything we deliver gets a second look from someone other than its author.
      </p>
      <div className="mt-5 space-y-4">
        {query.signedOut && <Notice tone="success">You&apos;re signed out.</Notice>}
        {query.passwordChanged && (
          <Notice tone="success">Your password is changed. Sign in with the new one.</Notice>
        )}
        {query.accountCreated && (
          <Notice tone="success">Your account is ready. Sign in to start.</Notice>
        )}
        {query.error && (
          <Notice tone="error">
            Sign-in isn&apos;t set up correctly on this server. Tell the engineering lead.
          </Notice>
        )}
        <SignInForm next={safeNext(query.next) ?? "/"} />
      </div>
    </section>
  );
}
