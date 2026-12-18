import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Soft colour pairs for states (brand guide §2.3). A badge always carries a
 * text label, so colour is never the only signal.
 */
export const BADGE_TONES = {
  neutral: "bg-gra-wash text-gra-deep",
  success: "bg-emerald-100 text-emerald-800",
  warn: "bg-amber-100 text-amber-800",
  error: "bg-rose-100 text-rose-800",
  info: "bg-sky-100 text-sky-800",
  violet: "bg-violet-100 text-violet-800",
  count: "bg-gra-yellow text-gra-navy font-semibold",
} as const;

export type BadgeTone = keyof typeof BADGE_TONES;

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        BADGE_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
