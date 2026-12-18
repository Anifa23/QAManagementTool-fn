"use client";

import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { useMe } from "@/hooks/use-me";
import { errorMessage, errorStatus } from "@/lib/api";
import { leave } from "@/lib/leave";

/**
 * Someone can have a session and still be refused by the API: after being
 * removed from the team, or when their password was changed somewhere else.
 * Say so once, for the whole page.
 */
export function AccessGate({ children }: { children: ReactNode }) {
  const { isError, error, refetch, isFetching } = useMe();
  if (!isError) return children;

  if (errorStatus(error) === 401) {
    return (
      <Card title="Please sign in again">
        <div className="space-y-3">
          <Notice tone="info">{errorMessage(error)}</Notice>
          <button type="button" className="btn-primary" onClick={() => leave()}>
            Sign in again
          </button>
        </div>
      </Card>
    );
  }

  const refused = errorStatus(error) === 403;
  return (
    <Card title={refused ? "You don't have access" : "Second Look didn't load"}>
      <div className="space-y-3">
        <Notice tone="error">{errorMessage(error)}</Notice>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          Try again
        </button>
      </div>
    </Card>
  );
}
