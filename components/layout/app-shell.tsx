import { Suspense, type ReactNode } from "react";
import { ProjectSelector } from "@/components/project/project-selector";
import { AccessGate } from "./access-gate";
import { Header } from "./header";
import { SidebarNav } from "./sidebar-nav";
import { UserMenu } from "./user-menu";

/**
 * The signed-in layout: the GR OS header, then the sidebar beside the page.
 * Under 820px the sidebar sits above the page as scrolling rows (FR-NAV-8).
 *
 * The Suspense boundaries are there because the selector, the sidebar and the
 * home page all read the URL's search params.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header
        tools={
          <>
            <Suspense fallback={<div className="h-9 w-full sm:w-64" />}>
              <ProjectSelector />
            </Suspense>
            <UserMenu />
          </>
        }
      />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-5 shell:flex-row shell:gap-6 shell:px-6 shell:py-7">
        <aside className="shell:sticky shell:top-24 shell:w-60 shell:shrink-0 shell:self-start print:hidden">
          <Suspense fallback={<div className="h-24 rounded-2xl bg-white shell:h-96" />}>
            <SidebarNav />
          </Suspense>
        </aside>
        <main className="min-w-0 flex-1">
          <AccessGate>
            <Suspense>{children}</Suspense>
          </AccessGate>
        </main>
      </div>
      <footer className="mx-auto w-full max-w-7xl px-6 pb-8 text-center text-xs text-gra-muted print:hidden">
        Grow Rwanda · Kigali
      </footer>
    </div>
  );
}
