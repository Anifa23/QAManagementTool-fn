"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CARD_SHADOW } from "@/components/ui/card";

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-md px-4 pt-10">
      <section className={`rounded-2xl bg-white px-6 py-6 ${CARD_SHADOW}`}>
        <h1 className="text-2xl font-semibold text-gra-deep">Something went wrong on this page</h1>
        <p className="mt-2 text-sm text-gra-ink-2">
          Reload the page to try again. If it keeps happening, tell the QA lead what you were doing.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
            Reload page
          </button>
          <Link href="/" className="btn-secondary">
            See all projects
          </Link>
        </div>
        {error.digest && <p className="mt-4 text-xs text-gra-ink-2">Reference: {error.digest}</p>}
      </section>
    </main>
  );
}
