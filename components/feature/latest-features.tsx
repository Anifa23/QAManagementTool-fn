"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Loaded } from "@/components/ui/loaded";
import { useDepartment } from "@/hooks/use-department";
import { useFeatures } from "@/hooks/use-tracking";
import { featureHref, sectionHref } from "@/lib/constants";
import { FEATURE_STATUSES, featureCode } from "@/lib/tracking";
import { FeatureDialog } from "./feature-dialog";

const SHOWN = 5;

/** The newest features on the project's own page, and the button that adds one. */
export function LatestFeatures({ projectId }: { projectId: string }) {
  const features = useFeatures(projectId);
  const department = useDepartment();
  const [adding, setAdding] = useState(false);

  return (
    <Card
      title="Features"
      actions={
        <button type="button" className="btn-primary shrink-0" onClick={() => setAdding(true)}>
          Add a feature
        </button>
      }
    >
      <Loaded queries={[features]} loading="Loading features…">
        {(list) =>
          list.length ? (
            <>
              <ul className="-mt-2.5 divide-y divide-gra-hair">
                {list
                  .slice(-SHOWN)
                  .reverse()
                  .map((feature) => {
                    const { label, tone } = FEATURE_STATUSES[feature.status];
                    return (
                      <li key={feature.id} className="flex items-center justify-between gap-3">
                        <Link
                          href={featureHref(projectId, feature.id, department)}
                          className="min-w-0 rounded-sm py-2.5 text-sm font-medium break-words text-gra-ink hover:underline"
                        >
                          {featureCode(feature)} {feature.title}
                        </Link>
                        <Badge tone={tone}>{label}</Badge>
                      </li>
                    );
                  })}
              </ul>
              <Link
                href={sectionHref(projectId, "features", department)}
                className="mt-2 inline-block rounded-sm text-sm font-medium text-gra-deep hover:underline"
              >
                All features →
              </Link>
            </>
          ) : (
            <Empty>No features yet. Add the first thing the client asked for.</Empty>
          )
        }
      </Loaded>
      <FeatureDialog open={adding} onClose={() => setAdding(false)} projectId={projectId} />
    </Card>
  );
}
