"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { errorStatus } from "@/lib/api";

/** Trying again can't fix a refusal (4xx), so only retry when the server or network failed. */
function shouldRetry(failures: number, error: unknown): boolean {
  const status = errorStatus(error);
  return failures < 1 && (status === undefined || status >= 500);
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            gcTime: 5 * 60 * 1000,
            retry: shouldRetry,
            refetchOnWindowFocus: false,
          },
          mutations: { retry: 0 },
        },
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
