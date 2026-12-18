"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { useProject } from "@/hooks/use-projects";
import { DEPARTMENTS, WORK_TYPES } from "@/lib/constants";
import { MISSING, formatDate } from "@/lib/formatters";
import { ProjectDialog } from "./project-dialog";

/** The project's own details, with the way to edit them (FR-PRJ-1). */
export function ProjectDetails({ projectId }: { projectId: string }) {
  const { data: project } = useProject(projectId);
  const [editing, setEditing] = useState(false);
  if (!project) return null;

  const rows = [
    ["Client", project.client],
    ["Department", DEPARTMENTS[project.department].label],
    ["Main work type", WORK_TYPES[project.workType].label],
    ["Project inbox", project.inbox ?? MISSING],
    ["Created", formatDate(project.createdAt)],
  ];

  return (
    <Card
      title={project.name}
      actions={
        <button type="button" className="btn-secondary shrink-0" onClick={() => setEditing(true)}>
          Edit project
        </button>
      }
    >
      <dl className="grid gap-4 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-medium text-gra-ink-2">{label}</dt>
            <dd className="text-sm break-words text-gra-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <ProjectDialog open={editing} onClose={() => setEditing(false)} project={project} />
    </Card>
  );
}
