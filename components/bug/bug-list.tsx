"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { FilterPills } from "@/components/ui/filter-pills";
import { Loaded } from "@/components/ui/loaded";
import { PageTitle } from "@/components/ui/page-title";
import { useBugs } from "@/hooks/use-tracking";
import { findSection } from "@/lib/constants";
import { labelOptions } from "@/lib/options";
import { BUG_FILTERS, matchesBugFilter, type BugFilter } from "@/lib/tracking-schemas";
import { BugDialog } from "./bug-dialog";
import { BugTable } from "./bug-table";

const section = findSection("bugs")!;

const EMPTY: Record<BugFilter, string> = {
  open: "No open bugs.",
  client: "No bugs found by a client.",
  all: "No bugs yet.",
};

/** The bugs page (FR-BUG-1, FR-BUG-2). */
export function BugList({ projectId }: { projectId: string }) {
  const bugs = useBugs(projectId);
  const [filter, setFilter] = useState<BugFilter>("open");
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageTitle
        title={section.label}
        subtitle={section.summary}
        actions={
          <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
            Log a bug
          </button>
        }
      />
      <div className="mb-4">
        <FilterPills
          label="Show"
          options={labelOptions(BUG_FILTERS)}
          value={filter}
          onChange={setFilter}
        />
      </div>
      <Card>
        <Loaded queries={[bugs]} loading="Loading bugs…">
          {(list) => (
            <BugTable
              projectId={projectId}
              bugs={list.filter((bug) => matchesBugFilter(bug, filter))}
              empty={EMPTY[filter]}
            />
          )}
        </Loaded>
      </Card>
      <BugDialog open={adding} onClose={() => setAdding(false)} projectId={projectId} />
    </>
  );
}
