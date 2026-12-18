"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BugDialog } from "@/components/bug/bug-dialog";
import { BugTable } from "@/components/bug/bug-table";
import { TestCaseDialog } from "@/components/test-case/test-case-dialog";
import { TestCaseTable } from "@/components/test-case/test-case-table";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DeleteButton } from "@/components/ui/delete-button";
import { Empty } from "@/components/ui/empty";
import { Loaded } from "@/components/ui/loaded";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { useDepartment } from "@/hooks/use-department";
import { useDeleteFeature, useFeature } from "@/hooks/use-tracking";
import { sectionHref } from "@/lib/constants";
import { FEATURE_STATUSES, PRIORITIES, featureCode } from "@/lib/tracking";
import type { FeatureDetail } from "@/types";
import { FeatureDialog } from "./feature-dialog";
import { RequirementSourceList } from "./requirement-source-list";

/** One feature with its test cases and bugs (FR-FEA-4). */
export function FeaturePage({ projectId, featureId }: { projectId: string; featureId: string }) {
  const feature = useFeature(projectId, featureId);
  const board = sectionHref(projectId, "features", useDepartment());
  return (
    <>
      <Link
        href={board}
        className="mb-3 inline-block rounded-sm text-sm font-medium text-gra-deep hover:underline"
      >
        ← All features
      </Link>
      <Loaded queries={[feature]} loading="Loading the feature…">
        {(data) => <Details feature={data} board={board} />}
      </Loaded>
    </>
  );
}

function Details({ feature, board }: { feature: FeatureDetail; board: string }) {
  const router = useRouter();
  const [open, setOpen] = useState<"edit" | "test" | "bug" | null>(null);
  const remove = useDeleteFeature(feature.projectId, feature.id, () => router.replace(board));
  const { projectId, testCases, bugs } = feature;
  const code = featureCode(feature);
  const status = FEATURE_STATUSES[feature.status];
  const priority = PRIORITIES[feature.priority];
  const close = () => setOpen(null);

  return (
    <>
      <PageTitle
        title={
          <span className="break-words">
            {code} {feature.title}
          </span>
        }
        subtitle={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Badge
              tone={status.tone}
              className={status.tone === "neutral" ? "bg-white" : undefined}
            >
              {status.label}
            </Badge>
            {[
              `${priority.label} priority`,
              feature.owner ? `Owner: ${feature.owner.name}` : "No owner yet",
            ].join(" · ")}
          </span>
        }
        actions={
          <button type="button" className="btn-secondary" onClick={() => setOpen("edit")}>
            Edit feature
          </button>
        }
      />
      <div className="space-y-6">
        {feature.openQuestion && (
          <Notice tone="warn">
            <strong className="font-semibold">Open question for the client:</strong>{" "}
            <span className="whitespace-pre-wrap">{feature.openQuestion}</span>
          </Notice>
        )}
        <Card title="What it should do">
          <div className="space-y-3 text-sm text-gra-ink-body">
            {feature.description && (
              <p className="break-words whitespace-pre-wrap">{feature.description}</p>
            )}
            {feature.acceptance.length > 0 && (
              <>
                <h3 className="text-sm text-gra-ink">Acceptance criteria</h3>
                <ul className="list-disc space-y-1 pl-5 break-words">
                  {feature.acceptance.map((line, index) => (
                    <li key={index}>{line}</li>
                  ))}
                </ul>
              </>
            )}
            {!feature.description && !feature.acceptance.length && (
              <Empty>No description or acceptance criteria yet.</Empty>
            )}
          </div>
        </Card>
        <Card title="Where the requirements are">
          <RequirementSourceList projectId={projectId} sources={feature.requirementSources} />
        </Card>
        <Card
          title="Test cases"
          actions={
            <button type="button" className="btn-secondary" onClick={() => setOpen("test")}>
              Add a test case
            </button>
          }
        >
          <TestCaseTable
            projectId={projectId}
            testCases={testCases}
            inFeature
            empty="No test cases yet. A feature needs at least one before it can be done."
          />
        </Card>
        <Card
          title="Bugs"
          actions={
            <button type="button" className="btn-secondary" onClick={() => setOpen("bug")}>
              Log a bug
            </button>
          }
        >
          <BugTable
            projectId={projectId}
            bugs={bugs}
            inFeature
            empty="No bugs logged for this feature."
          />
        </Card>
        <DeleteButton
          label="Delete feature"
          question={`Delete ${code}? Its test cases and bugs stay in the project, without a feature. This can't be undone.`}
          onConfirm={() => remove.mutate(undefined)}
          pending={remove.isPending}
          error={remove.error}
        />
      </div>
      <FeatureDialog
        open={open === "edit"}
        onClose={close}
        projectId={projectId}
        feature={feature}
      />
      <TestCaseDialog
        open={open === "test"}
        onClose={close}
        projectId={projectId}
        featureId={feature.id}
      />
      <BugDialog
        open={open === "bug"}
        onClose={close}
        projectId={projectId}
        draft={{ featureId: feature.id }}
      />
    </>
  );
}
