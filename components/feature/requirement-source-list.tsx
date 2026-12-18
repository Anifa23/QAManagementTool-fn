"use client";

import { Empty } from "@/components/ui/empty";
import { useProject } from "@/hooks/use-projects";
import { REQUIREMENT_SOURCES } from "@/lib/requirement-sources";
import type { RequirementSource } from "@/types";

interface RequirementSourceListProps {
  projectId: string;
  sources: RequirementSource[];
}

/** Where a feature's requirements are, with links to open them. */
export function RequirementSourceList({ projectId, sources }: RequirementSourceListProps) {
  const { data: project } = useProject(projectId);
  if (!sources.length) return <Empty>No place chosen yet. Edit the feature to add one.</Empty>;

  const inbox = project?.inbox
    ? `Project inbox (${project.inbox})`
    : "Project inbox, which isn't set yet. Add it under Edit project.";
  return (
    <ul className="divide-y divide-gra-hair">
      {sources.map(({ kind, reference }, index) => (
        <li key={index} className="py-2.5 text-sm first:pt-0 last:pb-0">
          <div className="text-xs font-medium text-gra-ink-2">
            {REQUIREMENT_SOURCES[kind].label}
          </div>
          {kind === "EMAIL" ? (
            <div className="break-words text-gra-ink">{reference ?? inbox}</div>
          ) : (
            // The API only accepts http and https links here.
            <a
              href={reference ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="link break-all"
            >
              {reference}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
