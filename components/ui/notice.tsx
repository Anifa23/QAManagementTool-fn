import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface NoticeProps {
  tone?: "info" | "success" | "warn" | "error";
  /** The notice sits straight on the grey page, not in a card. */
  onPage?: boolean;
  children: ReactNode;
  className?: string;
}

export function Notice({ tone = "info", onPage = false, children, className }: NoticeProps) {
  const tones = {
    info: `${onPage ? "bg-white" : "bg-gra-wash"} text-gra-deep border-transparent`,
    success: "bg-emerald-50 text-emerald-900 border-emerald-200",
    warn: "bg-amber-50 text-amber-900 border-amber-200",
    error: "bg-rose-50 text-rose-900 border-rose-200",
  };
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("rounded-xl border px-3.5 py-2.5 text-sm", tones[tone], className)}
    >
      {children}
    </div>
  );
}
