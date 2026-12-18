"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { errorMessage, errorStatus } from "@/lib/api";
import { Empty } from "./empty";
import { Notice } from "./notice";

interface LoadedProps<Data extends unknown[]> {
  queries: { [Index in keyof Data]: UseQueryResult<Data[Index]> };
  /** Shown while waiting, for example "Loading bugs…". */
  loading: string;
  children: (...data: NoInfer<Data>) => ReactNode;
}

/** Shows its children once every query has data, or says what is wrong. */
export function Loaded<Data extends unknown[]>({ queries, loading, children }: LoadedProps<Data>) {
  const list = queries as UseQueryResult[];
  // If a refresh fails because the connection dropped, what is already on
  // screen is still useful. If the item has been deleted, it isn't.
  const failed = list.find(
    (query) => query.isError && (query.data === undefined || errorStatus(query.error) === 404),
  );
  if (failed) {
    return (
      <div className="space-y-3">
        <Notice tone="error">{errorMessage(failed.error)}</Notice>
        <button type="button" className="btn-secondary" onClick={() => failed.refetch()}>
          Try again
        </button>
      </div>
    );
  }
  if (list.some((query) => query.data === undefined)) return <Empty>{loading}</Empty>;
  return children(...(list.map((query) => query.data) as NoInfer<Data>));
}
