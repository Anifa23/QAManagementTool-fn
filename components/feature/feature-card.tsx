"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { CARD_SHADOW } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { useDepartment } from "@/hooks/use-department";
import { useMoveFeature } from "@/hooks/use-tracking";
import { errorMessage } from "@/lib/api";
import { featureHref } from "@/lib/constants";
import { labelOptions } from "@/lib/options";
import { FEATURE_STATUSES, PRIORITIES, featureCode, testSummary } from "@/lib/tracking";
import { cn } from "@/lib/utils";
import type { Feature, FeatureStatus } from "@/types";

interface FeatureCardProps {
  feature: Feature;
  /** It has just been moved here, so the keyboard focus follows it. */
  justMoved: boolean;
  onMoved: () => void;
}

/** One card on the board (FR-FEA-2). */
export function FeatureCard({ feature, justMoved, onMoved }: FeatureCardProps) {
  const department = useDepartment();
  const move = useMoveFeature(feature.projectId, feature.id, onMoved);
  const select = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (justMoved) select.current?.focus();
  }, [justMoved]);

  const code = featureCode(feature);
  const priority = PRIORITIES[feature.priority];
  const tests = testSummary(feature.tests);

  return (
    <li className={cn("space-y-2.5 rounded-2xl bg-white p-4", CARD_SHADOW)}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-auto text-xs font-medium text-gra-ink-2">{code}</span>
        {feature.source !== "INTERNAL" && <Badge tone="info">From client</Badge>}
        <Badge tone={priority.tone}>{priority.label} priority</Badge>
      </div>
      <h3 className="text-sm break-words">
        <Link
          href={featureHref(feature.projectId, feature.id, department)}
          className="rounded-sm text-gra-ink hover:underline"
        >
          {feature.title}
        </Link>
      </h3>
      <p className="text-xs text-gra-ink-2">
        <span className={cn("font-medium", tests.className)}>{tests.text}</span>
        {feature.openBugs > 0 &&
          ` · ${feature.openBugs} open ${feature.openBugs === 1 ? "bug" : "bugs"}`}
      </p>
      <select
        ref={select}
        aria-label={`Status of ${code}`}
        className="input"
        value={move.isPending ? move.variables.status : feature.status}
        onChange={(event) => move.mutate({ status: event.target.value as FeatureStatus })}
      >
        {labelOptions(FEATURE_STATUSES).map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {/* FR-FEA-6: the API's message names what is missing. */}
      {move.isError && <Notice tone="error">{errorMessage(move.error)}</Notice>}
    </li>
  );
}
