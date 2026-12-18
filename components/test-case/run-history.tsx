import { Badge } from "@/components/ui/badge";
import { Empty } from "@/components/ui/empty";
import { formatDateTime } from "@/lib/formatters";
import { TEST_RESULTS } from "@/lib/tracking";
import type { TestRun } from "@/types";

function runner(run: TestRun) {
  if (run.byRunner) return "Test runner";
  return run.by?.name ?? "Someone who was removed";
}

/** The last 10 runs, newest first (FR-TST-8). */
export function RunHistory({ runs }: { runs: TestRun[] }) {
  return (
    <section aria-labelledby="run-history" className="space-y-2 border-t border-gra-hair pt-4">
      <h3 id="run-history" className="text-sm text-gra-deep">
        Last runs
      </h3>
      {runs.length === 0 && <Empty>It hasn&apos;t been run yet.</Empty>}
      <ul className="divide-y divide-gra-hair">
        {runs.map((run) => (
          <li key={run.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
            <Badge tone={TEST_RESULTS[run.result].tone}>{TEST_RESULTS[run.result].label}</Badge>
            <span className="text-gra-ink">{runner(run)}</span>
            <span className="ml-auto text-xs text-gra-ink-2 tabular-nums">
              {run.durationMs !== null && `${(run.durationMs / 1000).toFixed(1)} s · `}
              {formatDateTime(run.createdAt)}
            </span>
            {run.error && <p className="w-full text-xs break-words text-rose-700">{run.error}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
