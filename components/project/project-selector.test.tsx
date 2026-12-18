import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useProjects } from "@/hooks/use-projects";
import type { Project } from "@/types";
import { ProjectSelector } from "./project-selector";

const route = vi.hoisted(() => ({ push: vi.fn(), pathname: "/", search: "", projectId: "" }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: route.push }),
  usePathname: () => route.pathname,
  useParams: () => (route.projectId ? { projectId: route.projectId } : {}),
  useSearchParams: () => new URLSearchParams(route.search),
}));
vi.mock("@/hooks/use-projects", () => ({ useProjects: vi.fn() }));
vi.mock("./project-dialog", () => ({
  ProjectDialog: ({ open }: { open: boolean }) => (open ? <p>The new project form</p> : null),
}));

const PROJECTS = [
  { id: "a", name: "Ordering", department: "ENGINEERING" },
  { id: "b", name: "UI kit", department: "DESIGN" },
] as Project[];

function show(pathname = "/", search = "", projectId = "") {
  Object.assign(route, { pathname, search, projectId });
  render(<ProjectSelector />);
  return screen.getByLabelText<HTMLSelectElement>("Project");
}
const labels = (select: HTMLSelectElement) =>
  [...select.options].filter((option) => !option.disabled).map((option) => option.text);

describe("ProjectSelector", () => {
  beforeEach(() => {
    vi.mocked(useProjects).mockReturnValue({ data: PROJECTS } as ReturnType<typeof useProjects>);
  });

  it("FR-NAV-4: shows each project's department when All is selected", () => {
    expect(labels(show())).toEqual(["Ordering · Engineering", "UI kit · Design", "New project…"]);
  });

  it("FR-NAV-4: follows the department filter", () => {
    expect(labels(show("/", "dept=DESIGN"))).toEqual(["UI kit", "New project…"]);
  });

  it("keeps the open project listed when the filter would hide it", () => {
    const select = show("/p/a/bugs", "dept=DESIGN", "a");
    expect(labels(select)).toContain("Ordering");
    expect(select.value).toBe("a");
  });

  it("FR-NAV-6: stays on the same section and filter when switching projects", () => {
    fireEvent.change(show("/p/a/bugs", "dept=DESIGN", "a"), { target: { value: "b" } });
    expect(route.push).toHaveBeenCalledWith("/p/b/bugs?dept=DESIGN");
  });

  it("FR-NAV-4: opens the form from New project…", () => {
    fireEvent.change(show(), { target: { value: "new" } });
    expect(screen.getByText("The new project form")).toBeTruthy();
    expect(route.push).not.toHaveBeenCalled();
  });
});
