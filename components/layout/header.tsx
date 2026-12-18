import Link from "next/link";
import type { ReactNode } from "react";
import { APP_NAME } from "@/lib/site";

/**
 * The GR OS header: white, sticky, the logo and the module name, with the
 * four-colour stripe underneath (brand guide §4 and §5). `tools` is the slot
 * on the right for the project selector and the signed-in person (FR-NAV-4,
 * FR-NAV-5).
 */
export function Header({ tools }: { tools?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b border-gra-hair bg-white print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/growrwanda-logo.png" alt="Grow Rwanda" className="h-10 w-auto" />
          <span className="border-l border-gra-hair pl-3.5 text-[15px] leading-tight font-semibold text-gra-deep">
            {APP_NAME}
          </span>
        </Link>
        {tools && <div className="ml-auto flex flex-wrap items-center gap-2">{tools}</div>}
      </div>
      <div className="tricolor" />
    </header>
  );
}
