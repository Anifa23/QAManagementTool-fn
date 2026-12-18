"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Loaded } from "@/components/ui/loaded";
import { PageTitle } from "@/components/ui/page-title";
import { useDepartment } from "@/hooks/use-department";
import { useProjects } from "@/hooks/use-projects";
import { DEPARTMENTS, WORK_TYPES, sectionHref } from "@/lib/constants";
import { ProjectDialog } from "./project-dialog";

/** The home page: every project in the chosen department. */
export function ProjectList() {
  const router = useRouter();
  const department = useDepartment();
  const query = useProjects();
  const [creating, setCreating] = useState(false);

  const label = department && DEPARTMENTS[department].label;
  const projects = (query.data ?? []).filter(
    (project) => !department || project.department === department,
  );
  // FR-PRJ-5 and FR-PRJ-6: an empty workspace or department offers the next step.
  const createLabel = label
    ? `Create ${/^[AEIOU]/.test(label) ? "an" : "a"} ${label} project`
    : "Create a project";

  return (
    <>
      <PageTitle
        title={label ? `${label} projects` : "Projects"}
        subtitle="Everything we deliver gets a second look from someone other than its author."
        actions={
          projects.length ? (
            <button type="button" className="btn-primary" onClick={() => setCreating(true)}>
              New project
            </button>
          ) : null
        }
      />
      <Card>
        <Loaded queries={[query]} loading="Loading projects…">
          {() =>
            projects.length === 0 ? (
              <div className="space-y-3">
                <Empty>{label ? `No ${label} projects yet.` : "No projects yet."}</Empty>
                <button type="button" className="btn-primary" onClick={() => setCreating(true)}>
                  {createLabel}
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-gra-hair">
                {projects.map((project) => (
                  <li
                    key={project.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium break-words text-gra-ink">
                        {project.name}
                      </div>
                      <div className="text-xs break-words text-gra-ink-2">
                        {[
                          project.client,
                          DEPARTMENTS[project.department].label,
                          WORK_TYPES[project.workType].label,
                        ].join(" · ")}
                      </div>
                    </div>
                    <Link
                      href={sectionHref(project.id, "overview", department)}
                      className="btn-secondary shrink-0"
                      aria-label={`Open ${project.name}`}
                    >
                      Open
                    </Link>
                  </li>
                ))}
              </ul>
            )
          }
        </Loaded>
      </Card>
      <ProjectDialog
        open={creating}
        onClose={() => setCreating(false)}
        onSaved={(project) =>
          router.push(
            sectionHref(
              project.id,
              "overview",
              department === project.department ? department : null,
            ),
          )
        }
        department={department}
      />
    </>
  );
}
