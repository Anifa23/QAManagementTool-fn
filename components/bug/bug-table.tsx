"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Empty } from "@/components/ui/empty";
import { useDepartment } from "@/hooks/use-department";
import { featureHref } from "@/lib/constants";
import { MISSING } from "@/lib/formatters";
import { BUG_STATUSES, FOUND_BY, SEVERITIES, bugCode, featureCode } from "@/lib/tracking";
import type { Bug } from "@/types";
import { BugDialog } from "./bug-dialog";
import { BugSteps } from "./bug-steps";

interface BugTableProps {
  projectId: string;
  bugs: Bug[];
  /** On a feature's own page there is no need to name the feature. */
  inFeature?: boolean;
  empty: string;
}

/** The bugs, and the form they open in (FR-BUG-1). */
export function BugTable({ projectId, bugs, inFeature, empty }: BugTableProps) {
  const department = useDepartment();
  const [editing, setEditing] = useState<Bug>();

  const columns: Column<Bug>[] = [
    {
      header: "Bug",
      cell: (bug) => (
        <div className="space-y-1">
          <button
            type="button"
            className="rounded-sm text-left font-medium break-words text-gra-ink hover:underline"
            onClick={() => setEditing(bug)}
          >
            <span className="text-gra-ink-2">{bugCode(bug)}</span> {bug.title}
          </button>
          {!inFeature && bug.feature && (
            <div className="text-xs">
              <Link
                href={featureHref(projectId, bug.feature.id, department)}
                className="rounded-sm break-words text-gra-ink-2 hover:underline"
              >
                {featureCode(bug.feature)} {bug.feature.title}
              </Link>
            </div>
          )}
        </div>
      ),
    },
    {
      header: "Severity",
      cell: ({ severity }) => (
        <Badge tone={SEVERITIES[severity].tone}>{SEVERITIES[severity].label}</Badge>
      ),
    },
    { header: "Found by", cell: (bug) => FOUND_BY[bug.foundBy] },
    {
      header: "Status",
      cell: ({ status, fixedBy }) => (
        <>
          <Badge tone={BUG_STATUSES[status].tone}>{BUG_STATUSES[status].label}</Badge>
          {status === "FIXED" && fixedBy && (
            <div className="mt-0.5 text-xs text-gra-ink-2">by {fixedBy.name}</div>
          )}
        </>
      ),
    },
    { header: "Assignee", cell: (bug) => bug.assignee?.name ?? MISSING },
    {
      header: "Next step",
      className: "@3xl:w-56",
      cell: (bug) => <BugSteps bug={bug} />,
    },
  ];

  return (
    <>
      {bugs.length ? (
        <DataTable label="Bugs" columns={columns} rows={bugs} />
      ) : (
        <Empty>{empty}</Empty>
      )}
      <BugDialog
        open={Boolean(editing)}
        onClose={() => setEditing(undefined)}
        projectId={projectId}
        bug={editing}
      />
    </>
  );
}
