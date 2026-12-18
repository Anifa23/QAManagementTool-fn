"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { FilterPills } from "@/components/ui/filter-pills";
import { Loaded } from "@/components/ui/loaded";
import { PageTitle } from "@/components/ui/page-title";
import { useTestCases } from "@/hooks/use-tracking";
import { findSection } from "@/lib/constants";
import { labelOptions } from "@/lib/options";
import { TEST_KINDS, TEST_RESULTS } from "@/lib/tracking";
import type { TestKind, TestResult } from "@/types";
import { TestCaseDialog } from "./test-case-dialog";
import { TestCaseTable } from "./test-case-table";

const section = findSection("tests")!;

/** The test cases page (FR-TST-1, FR-TST-2). */
export function TestCaseList({ projectId }: { projectId: string }) {
  const tests = useTestCases(projectId);
  const [result, setResult] = useState<TestResult | "ALL">("ALL");
  const [kind, setKind] = useState<TestKind | "ANY">("ANY");
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageTitle
        title={section.label}
        subtitle={section.summary}
        actions={
          <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
            New test case
          </button>
        }
      />
      <div className="mb-4 flex flex-wrap gap-x-6 gap-y-2">
        <FilterPills
          label="Result"
          options={[{ value: "ALL", label: "All" }, ...labelOptions(TEST_RESULTS)]}
          value={result}
          onChange={setResult}
        />
        <FilterPills
          label="Kind"
          options={[{ value: "ANY", label: "Any" }, ...labelOptions(TEST_KINDS)]}
          value={kind}
          onChange={setKind}
        />
      </div>
      <Card>
        <Loaded queries={[tests]} loading="Loading test cases…">
          {(list) => (
            <TestCaseTable
              projectId={projectId}
              testCases={list.filter(
                (test) =>
                  (result === "ALL" || test.result === result) &&
                  (kind === "ANY" || test.kind === kind),
              )}
              empty={list.length ? "No test cases match these filters." : "No test cases yet."}
            />
          )}
        </Loaded>
      </Card>
      <TestCaseDialog open={adding} onClose={() => setAdding(false)} projectId={projectId} />
    </>
  );
}
