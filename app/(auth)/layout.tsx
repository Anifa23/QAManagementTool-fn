import type { ReactNode } from "react";

/** Public pages show the logo alone, in a narrow centred bar (brand guide §4). */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-gra-hair bg-white">
        <div className="mx-auto flex max-w-2xl justify-center px-4 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/growrwanda-logo.png" alt="Grow Rwanda" className="h-10 w-auto" />
        </div>
        <div className="tricolor" />
      </header>
      <main className="mx-auto max-w-md px-4 pt-10 pb-8">{children}</main>
    </>
  );
}
