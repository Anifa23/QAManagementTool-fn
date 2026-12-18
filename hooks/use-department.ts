import { useSearchParams } from "next/navigation";
import { PROJECT_DEPARTMENTS } from "@/lib/constants";
import type { Department } from "@/types";

/** The department filter from `?dept=`. Null means All, and so does a value we don't know. */
export function useDepartment(): Department | null {
  const requested = useSearchParams().get("dept");
  return PROJECT_DEPARTMENTS.find((key) => key === requested) ?? null;
}
