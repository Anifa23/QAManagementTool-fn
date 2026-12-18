/**
 * Values shared with the API. They mirror the enums in the API's
 * prisma/schema.prisma: change both together.
 */

export type Department = "ENGINEERING" | "DESIGN" | "OPERATIONS" | "ACCOUNTING" | "LEADERSHIP";
export type WorkType = "CODE" | "DESIGN" | "ACCOUNTING_REPORTS" | "DOCUMENTS" | "CLIENT_EMAILS";
export type ReviewLevel = "PEER" | "LEAD" | "DIRECTOR" | "CEO";
export type SystemRole = "MEMBER" | "ADMIN";

/** The URL segment for each section of a project (FR-NAV-2). */
export type SectionSlug =
  "overview" | "sources" | "features" | "tests" | "bugs" | "reviews" | "standards";

/** The error body the API sends for every failure. */
export interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string;
  details?: { path: string; message: string }[];
  path: string;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  jobTitle: string;
  department: Department;
  reviewLevel: ReviewLevel;
  role: SystemRole;
  active: boolean;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  department: Department;
  workType: WorkType;
  inbox: string | null;
  createdAt: string;
  updatedAt: string;
}

/** What the sidebar badges count (FR-NAV-3). */
export interface ProjectCounts {
  sources: number;
  features: number;
  failingTests: number;
  openBugs: number;
  waitingReviews: number;
}

export type ProjectDetail = Project & { counts: ProjectCounts };

export type FeatureStatus = "REQUESTED" | "IN_PROGRESS" | "IN_QA" | "DONE";
export type Priority = "HIGH" | "MEDIUM" | "LOW";
export type FeatureSource = "CLIENT_EMAIL" | "CLIENT_CALL" | "INTERNAL";
/** Where requirements are fetched from. */
export type RequirementSourceKind = "EMAIL" | "RECORDING" | "ASANA" | "OTHER";
export type TestKind = "AUTOMATED" | "AI" | "MANUAL";
export type TestResult = "NOT_RUN" | "PASS" | "FAIL" | "BLOCKED";
export type TestOrigin = "MANUAL" | "AI" | "CLIENT_SOURCE" | "CLIENT_CORRECTION";
export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
export type FoundBy = "AUTOMATED_TEST" | "AI_CHECK" | "INTERNAL_REVIEW" | "CLIENT";
export type BugStatus = "OPEN" | "FIXING" | "FIXED" | "VERIFIED";
export type BugAction = "start" | "fixed" | "verify" | "reopen";

export interface PersonRef {
  id: string;
  name: string;
}

/** A linked feature or test case, enough to name it. */
export interface ItemRef {
  id: string;
  num: number;
  title: string;
}

export interface RequirementSource {
  kind: RequirementSourceKind;
  /** Which one it is: the subject of the email, or the name of the recorded meeting. */
  subject: string | null;
  /** Where it is: a link, or for email the address whose mailbox has it. */
  reference: string | null;
}

export interface Feature extends ItemRef {
  projectId: string;
  description: string | null;
  acceptance: string[];
  status: FeatureStatus;
  priority: Priority;
  source: FeatureSource;
  requirementSources: RequirementSource[];
  openQuestion: string | null;
  owner: PersonRef | null;
  tests: { total: number; passed: number; failed: number };
  openBugs: number;
}

export interface FeatureDetail extends Feature {
  testCases: TestCase[];
  bugs: Bug[];
}

export interface TestCase extends ItemRef {
  projectId: string;
  kind: TestKind;
  /** Its result comes from running the script, not from a person (FR-TST-3). */
  hasScript: boolean;
  origin: TestOrigin;
  result: TestResult;
  lastError: string | null;
  feature: ItemRef | null;
  runBy: PersonRef | null;
  runAt: string | null;
}

export interface TestRun {
  id: string;
  result: TestResult;
  by: PersonRef | null;
  byRunner: boolean;
  durationMs: number | null;
  error: string | null;
  createdAt: string;
}

export interface TestCaseDetail extends TestCase {
  steps: string | null;
  expected: string | null;
  code: string | null;
  runs: TestRun[];
}

/** A bug the API has filled in from a failed test (BR-TST-2). */
export interface BugDraft {
  title: string;
  details: string;
  severity: Severity;
  foundBy: FoundBy;
  testId: string;
  featureId: string | null;
}

export interface RecordedResult {
  test: TestCase;
  bugDraft: BugDraft | null;
}

export interface Bug extends ItemRef {
  projectId: string;
  details: string | null;
  severity: Severity;
  foundBy: FoundBy;
  status: BugStatus;
  feature: ItemRef | null;
  reporter: PersonRef;
  assignee: PersonRef | null;
  test: (ItemRef & { result: TestResult }) | null;
  regressionTest: (ItemRef & { result: TestResult }) | null;
  fixedBy: PersonRef | null;
  fixedAt: string | null;
  verifiedBy: PersonRef | null;
  verifiedAt: string | null;
  createdAt: string;
}
