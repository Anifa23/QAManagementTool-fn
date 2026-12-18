"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useDepartment } from "@/hooks/use-department";
import { useProjects } from "@/hooks/use-projects";
import { DEPARTMENTS, findSection, sectionHref } from "@/lib/constants";
import type { Project } from "@/types";
import { ProjectDialog } from "./project-dialog";

const NEW_PROJECT = "new";

/** The project list in the header (FR-NAV-4). */
export function ProjectSelector() {
  const router = useRouter();
  const pathname = usePathname();
  const { projectId } = useParams<{ projectId?: string }>();
  const department = useDepartment();
  const { data: projects = [], isPending } = useProjects();
  const [creating, setCreating] = useState(false);

  // Keep the open project in the list even when the filter would hide it.
  const visible = projects.filter(
    (project) => !department || project.department === department || project.id === projectId,
  );
  const selected = visible.some((project) => project.id === projectId) ? projectId : "";

  function open(id: string, filter: string | null) {
    // Stay on the same section when switching projects.
    const section = findSection(pathname.split("/")[3] ?? "")?.slug ?? "overview";
    router.push(sectionHref(id, section, filter));
  }

  function afterCreate(project: Project) {
    // Don't leave a filter on that hides the project they just made.
    const filter = department === project.department ? department : null;
    router.push(sectionHref(project.id, "overview", filter));
  }

  return (
    <>
      <select
        aria-label="Project"
        className="input w-full sm:w-64"
        value={selected}
        onChange={(event) => {
          if (event.target.value === NEW_PROJECT) setCreating(true);
          else open(event.target.value, department);
        }}
      >
        <option value="" disabled>
          {isPending ? "Loading projects…" : "Choose a project"}
        </option>
        {visible.map((project) => (
          <option key={project.id} value={project.id}>
            {department
              ? project.name
              : `${project.name} · ${DEPARTMENTS[project.department].label}`}
          </option>
        ))}
        <option value={NEW_PROJECT}>New project…</option>
      </select>
      <ProjectDialog
        open={creating}
        onClose={() => setCreating(false)}
        onSaved={afterCreate}
        department={department}
      />
    </>
  );
}
