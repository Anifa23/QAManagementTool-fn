import type { ReactNode } from "react";

/** One calm sentence, no illustration ("No open bugs."). */
export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-gra-ink-2">{children}</p>;
}
