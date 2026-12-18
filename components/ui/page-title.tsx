import type { ReactNode } from "react";

interface PageTitleProps {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}

export function PageTitle({ title, subtitle, actions }: PageTitleProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[28px] leading-tight font-semibold text-gra-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-gra-ink-2">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}
