import type { Department, ReviewLevel, SectionSlug, WorkType } from "@/types";

/** Requirements §3.1. Leadership has reviewers only, so it has no projects. */
export const DEPARTMENTS: Record<Department, { label: string; defaultWorkType: WorkType | null }> =
  {
    ENGINEERING: { label: "Engineering", defaultWorkType: "CODE" },
    DESIGN: { label: "Design", defaultWorkType: "DESIGN" },
    OPERATIONS: { label: "Operations", defaultWorkType: "CLIENT_EMAILS" },
    ACCOUNTING: { label: "Accounting", defaultWorkType: "ACCOUNTING_REPORTS" },
    LEADERSHIP: { label: "Leadership", defaultWorkType: null },
  };

/** The departments that own projects, in the order the filter shows them (FR-NAV-1). */
export const PROJECT_DEPARTMENTS: Department[] = [
  "ENGINEERING",
  "DESIGN",
  "OPERATIONS",
  "ACCOUNTING",
];

/** Requirements §3.2. */
export const WORK_TYPES: Record<WorkType, { label: string }> = {
  CODE: { label: "Code" },
  DESIGN: { label: "Design" },
  ACCOUNTING_REPORTS: { label: "Accounting & reports" },
  DOCUMENTS: { label: "Documents" },
  CLIENT_EMAILS: { label: "Client emails" },
};

/** Requirements §3.3. A person reviews at their own rank and any rank below it. */
export const REVIEW_LEVELS: Record<ReviewLevel, { label: string; rank: number; rule: string }> = {
  PEER: { label: "Peer", rank: 0, rule: "Every item. Anyone except the author." },
  LEAD: { label: "Lead", rank: 1, rule: "Anything a client will see." },
  DIRECTOR: { label: "Director", rank: 2, rule: "Important items." },
  CEO: { label: "CEO", rank: 3, rule: "Business-critical items only." },
};

export interface Section {
  slug: SectionSlug;
  label: string;
  /** One line on what the page is for, shown under its title. */
  summary: string;
  /** The delivery phase that builds it (requirements §14). */
  phase: number;
}

/** The sections of a project, in sidebar order (FR-NAV-2). */
export const SECTIONS: Section[] = [
  {
    slug: "overview",
    label: "Overview",
    summary: "Is this project ready to ship, and what is waiting on you.",
    phase: 3,
  },
  {
    slug: "sources",
    label: "Emails & recordings",
    summary: "Client emails and call transcripts, and the requests found in them.",
    phase: 5,
  },
  {
    slug: "features",
    label: "Features",
    summary: "What the client asked for, from requested to done.",
    phase: 1,
  },
  {
    slug: "tests",
    label: "Test cases",
    summary: "Automated, AI and manual checks, with their latest results.",
    phase: 1,
  },
  {
    slug: "bugs",
    label: "Bugs",
    summary: "What went wrong, who is fixing it, and who verified the fix.",
    phase: 1,
  },
  {
    slug: "reviews",
    label: "Review ladder",
    summary: "Work waiting for a second look, from peer up to CEO.",
    phase: 2,
  },
  {
    slug: "standards",
    label: "Standards & team",
    summary: "The written checks for each kind of work, and who reviews at which level.",
    phase: 3,
  },
];

export function findSection(slug: string): Section | undefined {
  return SECTIONS.find((section) => section.slug === slug);
}

/** `/p/{projectId}/{section}`, keeping the department filter (FR-NAV-6). */
export function sectionHref(projectId: string, slug: SectionSlug, department?: string | null) {
  return withDepartment(`/p/${encodeURIComponent(projectId)}/${slug}`, department);
}

/** `/p/{projectId}/features/{featureId}`, keeping the department filter. */
export function featureHref(projectId: string, featureId: string, department?: string | null) {
  const path = `${sectionHref(projectId, "features")}/${encodeURIComponent(featureId)}`;
  return withDepartment(path, department);
}

function withDepartment(path: string, department?: string | null) {
  return department ? `${path}?dept=${encodeURIComponent(department)}` : path;
}
