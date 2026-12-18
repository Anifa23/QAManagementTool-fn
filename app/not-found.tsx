import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { CARD_SHADOW } from "@/components/ui/card";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 pt-10">
        <section className={`rounded-2xl bg-white px-6 py-6 ${CARD_SHADOW}`}>
          <h1 className="text-2xl font-semibold text-gra-deep">We couldn&apos;t find that page</h1>
          <p className="mt-2 text-sm text-gra-ink-2">
            The link may be old, or the project may have been removed. Start again from the project
            list.
          </p>
          <div className="mt-5">
            <Link href="/" className="btn-primary">
              See all projects
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
