import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useProject, useProjects } from "@/hooks/use-projects";
import type { Department, Project, ProjectCounts } from "@/types";
import { SidebarNav } from "./sidebar-nav";

vi.mock("@/hooks/use-projects", () => ({ useProjects: vi.fn(), useProject: vi.fn() }));

function setData(departments?: Department[], counts?: ProjectCounts) {
  const projects = departments?.map((department, i) => ({ id: String(i), department }) as Project);
  vi.mocked(useProjects).mockReturnValue({ data: projects } as ReturnType<typeof useProjects>);
  vi.mocked(useProject).mockReturnValue({
    data: counts && { counts },
  } as ReturnType<typeof useProject>);
}

const route = vi.hoisted(() => ({
  params: {} as { projectId?: string },
  pathname: "/",
  search: "",
}));

vi.mock("next/navigation", () => ({
  useParams: () => route.params,
  usePathname: () => route.pathname,
  useSearchParams: () => new URLSearchParams(route.search),
}));

function setRoute(pathname: string, search = "", projectId?: string) {
  route.pathname = pathname;
  route.search = search;
  route.params = projectId ? { projectId } : {};
}

describe("SidebarNav", () => {
  beforeEach(() => {
    setRoute("/");
    setData();
  });

  it("FR-NAV-2: lists the seven sections in order", () => {
    setRoute("/p/abc/overview", "", "abc");
    render(<SidebarNav />);
    const nav = screen.getByRole("navigation", { name: "Project sections" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.textContent?.trim()),
    ).toEqual([
      "Overview",
      "Emails & recordings",
      "Features",
      "Test cases",
      "Bugs",
      "Review ladder",
      "Standards & team",
    ]);
  });

  it("FR-NAV-6: links each section to /p/{projectId}/{section} and marks the open one", () => {
    setRoute("/p/abc/tests", "", "abc");
    render(<SidebarNav />);
    const tests = screen.getByRole("link", { name: "Test cases" });
    expect(tests.getAttribute("href")).toBe("/p/abc/tests");
    expect(tests.getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Bugs" }).getAttribute("aria-current")).toBeNull();
  });

  it("FR-NAV-6: keeps the department filter when moving between sections", () => {
    setRoute("/p/abc/tests", "dept=DESIGN", "abc");
    render(<SidebarNav />);
    expect(screen.getByRole("link", { name: "Bugs" }).getAttribute("href")).toBe(
      "/p/abc/bugs?dept=DESIGN",
    );
    expect(screen.getByRole("link", { name: "Design" }).getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("link", { name: "All" }).getAttribute("href")).toBe("/p/abc/tests");
  });

  it("FR-NAV-1: offers All and the four departments that own projects", () => {
    render(<SidebarNav />);
    const nav = screen.getByRole("navigation", { name: "Department" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.textContent?.trim()),
    ).toEqual(["All", "Engineering", "Design", "Operations", "Accounting"]);
    expect(screen.getByRole("link", { name: "All" }).getAttribute("aria-current")).toBe("true");
  });

  it("ignores a department that doesn't exist", () => {
    setRoute("/", "dept=NOPE");
    render(<SidebarNav />);
    expect(screen.getByRole("link", { name: "All" }).getAttribute("aria-current")).toBe("true");
  });

  it("leaves the sections out until a project is open", () => {
    render(<SidebarNav />);
    expect(screen.queryByRole("navigation", { name: "Project sections" })).toBeNull();
  });

  it("FR-NAV-1: counts the projects in each department", () => {
    setData(["DESIGN", "DESIGN", "ENGINEERING"]);
    render(<SidebarNav />);
    const nav = screen.getByRole("navigation", { name: "Department" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.textContent?.trim()),
    ).toEqual([
      "All 3 projects",
      "Engineering 1 projects",
      "Design 2 projects",
      "Operations 0 projects",
      "Accounting 0 projects",
    ]);
  });

  it("FR-NAV-3: shows the badges, and says what each number means", () => {
    setRoute("/p/abc/overview", "", "abc");
    setData([], { sources: 2, features: 7, failingTests: 3, openBugs: 4, waitingReviews: 0 });
    render(<SidebarNav />);
    expect(screen.getByRole("link", { name: "Test cases 3 failing" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Bugs 4 open" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Features 7 in total" })).toBeTruthy();
    // Nothing waiting: no badge.
    expect(screen.getByRole("link", { name: "Review ladder" })).toBeTruthy();
  });
});
