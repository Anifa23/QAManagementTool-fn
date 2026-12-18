"use client";

import Link from "next/link";
import { useParams, usePathname, useSearchParams } from "next/navigation";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { CARD_SHADOW } from "@/components/ui/card";
import { useDepartment } from "@/hooks/use-department";
import { useProject, useProjects } from "@/hooks/use-projects";
import { DEPARTMENTS, PROJECT_DEPARTMENTS, SECTIONS, sectionHref } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ProjectCounts, SectionSlug } from "@/types";

const GROUP_LABEL = "px-1 text-xs font-medium text-gra-ink-2 shell:mb-1.5 shell:px-2";
// On narrow screens each group is one horizontally scrolling row (FR-NAV-8).
// `relative` keeps the screen-reader-only text inside the row: it is positioned
// absolutely, and would otherwise stick out and make the whole page scroll.
const ROW =
  "relative flex gap-1 overflow-x-auto pb-1 shell:flex-col shell:gap-0.5 shell:overflow-visible shell:pb-0";
const PILL =
  "inline-flex min-h-10 shrink-0 items-center justify-between gap-2 rounded-full px-3.5 py-1.5 text-sm whitespace-nowrap shell:min-h-0";

/** What each section's badge counts, and how it reads aloud (FR-NAV-3). */
const BADGES: Partial<
  Record<SectionSlug, { count: keyof ProjectCounts; tone: BadgeTone; meaning: string }>
> = {
  sources: { count: "sources", tone: "neutral", meaning: "in total" },
  features: { count: "features", tone: "neutral", meaning: "in total" },
  tests: { count: "failingTests", tone: "error", meaning: "failing" },
  bugs: { count: "openBugs", tone: "count", meaning: "open" },
  reviews: { count: "waitingReviews", tone: "count", meaning: "waiting" },
};

function SectionBadge({ slug, counts }: { slug: SectionSlug; counts?: ProjectCounts }) {
  const badge = BADGES[slug];
  const value = badge && counts?.[badge.count];
  if (!badge || !value) return null;
  return (
    <Badge tone={badge.tone} className="tabular-nums">
      {value} <span className="sr-only">{badge.meaning}</span>
    </Badge>
  );
}

/**
 * The department filter and the sections of the open project. The project,
 * section and department all live in the URL, so a link can be shared
 * (FR-NAV-6): `/p/{projectId}/{section}?dept=DESIGN`.
 */
export function SidebarNav() {
  const params = useParams<{ projectId?: string }>();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const projectId = params.projectId;
  const department = useDepartment();
  const { data: projects } = useProjects();
  const { data: project } = useProject(projectId);

  function departmentHref(next: string | null) {
    const query = new URLSearchParams(searchParams.toString());
    if (next) query.set("dept", next);
    else query.delete("dept");
    const text = query.toString();
    return text ? `${pathname}?${text}` : pathname;
  }

  const filters = [
    { key: null, label: "All" },
    ...PROJECT_DEPARTMENTS.map((key) => ({ key, label: DEPARTMENTS[key].label })),
  ];

  return (
    <div className={cn("flex flex-col gap-3 rounded-2xl bg-white p-3 shell:gap-5", CARD_SHADOW)}>
      <nav aria-label="Department" className="flex flex-col gap-1">
        <span className={GROUP_LABEL}>Department</span>
        <div className={ROW}>
          {filters.map(({ key, label }) => {
            const active = key === department;
            return (
              <Link
                key={label}
                href={departmentHref(key)}
                aria-current={active ? "true" : undefined}
                className={cn(
                  PILL,
                  active
                    ? "bg-gra-wash font-medium text-gra-deep"
                    : "text-gra-ink-2 hover:bg-gra-wash hover:text-gra-deep",
                )}
              >
                {label}{" "}
                {projects && (
                  <span className="text-xs tabular-nums">
                    {key ? projects.filter((p) => p.department === key).length : projects.length}{" "}
                    <span className="sr-only">projects</span>
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* The sections belong to a project, so they appear once one is open. */}
      {projectId && (
        <nav aria-label="Project sections" className="flex flex-col gap-1">
          <span className={GROUP_LABEL}>Project</span>
          <div className={ROW}>
            {SECTIONS.map(({ slug, label }) => {
              const href = sectionHref(projectId, slug, department);
              const path = `/p/${projectId}/${slug}`;
              // A page inside a section, such as one feature, keeps it lit.
              const active = pathname === path || pathname.startsWith(`${path}/`);
              return (
                <Link
                  key={slug}
                  href={href}
                  aria-current={pathname === path ? "page" : active ? "true" : undefined}
                  className={cn(
                    PILL,
                    "font-medium",
                    active ? "bg-gra-deep text-white" : "text-gra-ink hover:bg-gra-wash",
                  )}
                >
                  {label}
                  {/* The space keeps the label and the number apart when read aloud. */}{" "}
                  <SectionBadge slug={slug} counts={project?.counts} />
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
