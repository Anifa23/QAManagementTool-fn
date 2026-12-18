import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { CARD_SHADOW } from "@/components/ui/card";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: { absolute: "Create an account · Grow Rwanda" } };

export default async function SignUpPage(props: PageProps<"/sign-up">) {
  const query = await props.searchParams;
  return (
    <section className={`rounded-2xl bg-white px-6 py-6 ${CARD_SHADOW}`}>
      <h1 className="text-2xl font-semibold text-gra-deep">Create your account</h1>
      <p className="mt-2 text-sm text-gra-ink-2">
        Join your team in Second Look. You can start straight away.
      </p>
      <div className="mt-5">
        <SignUpForm next={safeNext(query.next) ?? "/"} />
      </div>
    </section>
  );
}
