"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Loaded } from "@/components/ui/loaded";
import { PageTitle } from "@/components/ui/page-title";
import { useFeatures } from "@/hooks/use-tracking";
import { findSection } from "@/lib/constants";
import { FEATURE_STATUSES, keysOf } from "@/lib/tracking";
import type { Feature } from "@/types";
import { FeatureCard } from "./feature-card";
import { FeatureDialog } from "./feature-dialog";

const section = findSection("features")!;

/** The features board (FR-FEA-1). */
export function FeatureBoard({ projectId }: { projectId: string }) {
  const features = useFeatures(projectId);
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageTitle
        title={section.label}
        subtitle={section.summary}
        actions={
          <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
            New feature
          </button>
        }
      />
      <Loaded queries={[features]} loading="Loading features…">
        {(list) =>
          list.length ? (
            <Columns features={list} />
          ) : (
            <Card>
              <Empty>No features yet. Add the first thing the client asked for.</Empty>
            </Card>
          )
        }
      </Loaded>
      <FeatureDialog open={adding} onClose={() => setAdding(false)} projectId={projectId} />
    </>
  );
}

function Columns({ features }: { features: Feature[] }) {
  const [movedId, setMovedId] = useState<string | null>(null);
  return (
    <div className="@container">
      <div className="grid items-start gap-x-3 gap-y-6 @lg:grid-cols-2 @4xl:grid-cols-4">
        {keysOf(FEATURE_STATUSES).map((status) => {
          const { label } = FEATURE_STATUSES[status];
          const inColumn = features.filter((feature) => feature.status === status);
          return (
            <section key={status} aria-labelledby={`column-${status}`} className="min-w-0">
              <div className="mb-2 flex items-center gap-2 px-1">
                <h2 id={`column-${status}`} className="text-sm font-semibold text-gra-deep">
                  {label}
                </h2>
                <Badge className="bg-white tabular-nums">
                  {inColumn.length} <span className="sr-only">features</span>
                </Badge>
              </div>
              {inColumn.length ? (
                <ul className="space-y-3">
                  {inColumn.map((feature) => (
                    <FeatureCard
                      key={feature.id}
                      feature={feature}
                      justMoved={feature.id === movedId}
                      onMoved={() => setMovedId(feature.id)}
                    />
                  ))}
                </ul>
              ) : (
                <p className="px-1 text-sm text-gra-ink-2">Nothing here.</p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
