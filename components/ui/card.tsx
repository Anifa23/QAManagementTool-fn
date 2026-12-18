import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The standard elevation. Cards have no border: the shadow and the grey page separate them. */
export const CARD_SHADOW = "shadow-[0_1px_2px_rgba(0,0,0,.04),0_6px_16px_rgba(0,0,0,.05)]";

interface CardProps {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Card({ title, actions, children, className }: CardProps) {
  return (
    <section className={cn("rounded-2xl bg-white", CARD_SHADOW, className)}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-gra-hair px-5 py-3.5">
          <h2 className="text-base font-semibold text-gra-deep">{title}</h2>
          {actions}
        </header>
      )}
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}
