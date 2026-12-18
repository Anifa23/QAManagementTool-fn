"use client";

import Link from "next/link";
import { useState } from "react";
import { BugDialog } from "@/components/bug/bug-dialog";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Empty } from "@/components/ui/empty";
import { useDepartment } from "@/hooks/use-department";
import { featureHref } from "@/lib/constants";
import { MISSING, formatDateTime } from "@/lib/formatters";
import { TEST_KINDS, TEST_RESULTS, featureCode, testCode } from "@/lib/tracking";
import type { BugDraft, TestCase } from "@/types";
import { ResultButtons } from "./result-buttons";
import { TestCaseDialog } from "./test-case-dialog";

interface TestCaseTableProps {
  projectId: string;
  testCases: TestCase[];
  /** On a feature's own page there is no need to name the feature. */
  inFeature?: boolean;
  empty: string;
}

/**
 * The test cases, and the dialogs they open (FR-TST-1). It stays on the page
 * when the list is empty: failing the last test under "Not run" empties the
 * list, and the bug form it opens has to survive that.
 */
export function TestCaseTable({ projectId, testCases, inFeature, empty }: TestCaseTableProps) {
  const department = useDepartment();
  const [opened, setOpened] = useState<TestCase>();
  const [draft, setDraft] = useState<BugDraft>();

  const columns: Column<TestCase>[] = [
    {
      header: "Test case",
      cell: (test) => (
        <div className="space-y-1">
          <button
            type="button"
            className="rounded-sm text-left font-medium break-words text-gra-ink hover:underline"
            onClick={() => setOpened(test)}
          >
            <span className="text-gra-ink-2">{testCode(test)}</span> {test.title}
          </button>
          {test.origin === "CLIENT_CORRECTION" && (
            <div>
              <Badge tone="info">From client correction</Badge>
            </div>
          )}
          {test.result === "FAIL" && test.lastError && (
            <p className="text-xs break-words text-rose-700">{test.lastError}</p>
          )}
        </div>
      ),
    },
    {
      header: "Feature",
      cell: ({ feature }) =>
        feature ? (
          <Link
            href={featureHref(projectId, feature.id, department)}
            className="rounded-sm break-words text-gra-ink hover:underline"
          >
            {featureCode(feature)} {feature.title}
          </Link>
        ) : (
          MISSING
        ),
    },
    { header: "Kind", cell: (test) => TEST_KINDS[test.kind] },
    {
      header: "Result",
      cell: ({ result }) => (
        <Badge tone={TEST_RESULTS[result].tone}>{TEST_RESULTS[result].label}</Badge>
      ),
    },
    {
      header: "Last run",
      cell: (test) =>
        test.runAt ? (
          <>
            <div>{test.runBy?.name ?? "Test runner"}</div>
            <div className="text-xs whitespace-nowrap text-gra-ink-2 tabular-nums">
              {formatDateTime(test.runAt)}
            </div>
          </>
        ) : (
          MISSING
        ),
    },
    {
      header: "Record",
      className: "@3xl:w-60",
      cell: (test) => <ResultButtons testCase={test} onFail={setDraft} />,
    },
  ];

  return (
    <>
      {testCases.length ? (
        <DataTable
          label="Test cases"
          columns={inFeature ? columns.filter(({ header }) => header !== "Feature") : columns}
          rows={testCases}
        />
      ) : (
        <Empty>{empty}</Empty>
      )}
      <TestCaseDialog
        open={Boolean(opened)}
        onClose={() => setOpened(undefined)}
        projectId={projectId}
        testCase={opened}
      />
      <BugDialog
        open={Boolean(draft)}
        onClose={() => setDraft(undefined)}
        projectId={projectId}
        draft={draft}
      />
    </>
  );
}
