import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useMe } from "@/hooks/use-me";
import { useSaveProject } from "@/hooks/use-projects";
import type { Project } from "@/types";
import { ProjectDialog } from "./project-dialog";

vi.mock("@/hooks/use-me", () => ({ useMe: vi.fn() }));
vi.mock("@/hooks/use-projects", () => ({ useSaveProject: vi.fn() }));

const MY_EMAIL = "habib@growrwanda.com";

describe("ProjectDialog", () => {
  const mutate = vi.fn();
  beforeEach(() => {
    vi.mocked(useMe).mockReturnValue({ data: { email: MY_EMAIL } } as ReturnType<typeof useMe>);
    vi.mocked(useSaveProject).mockReturnValue({ mutate } as unknown as ReturnType<
      typeof useSaveProject
    >);
  });

  const type = (label: RegExp, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const workType = () => screen.getByLabelText<HTMLSelectElement>("Main work type").value;

  it("FR-PRJ-2: choosing a department selects its default work type", () => {
    render(<ProjectDialog open onClose={vi.fn()} department="DESIGN" />);
    expect(workType()).toBe("DESIGN");
    type(/^Department/, "ACCOUNTING");
    expect(workType()).toBe("ACCOUNTING_REPORTS");
  });

  it("FR-PRJ-3: reminds the person to use an anonymized client name", () => {
    render(<ProjectDialog open onClose={vi.fn()} />);
    const client = screen.getByLabelText("Client");
    const hint = document.getElementById(client.getAttribute("aria-describedby")!);
    expect(hint?.textContent).toMatch(/anonymized name/);
  });

  it("says what is missing instead of sending it", async () => {
    render(<ProjectDialog open onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
    expect(await screen.findByText("Enter a project name.")).toBeTruthy();
    expect(screen.getByText("Enter a client.")).toBeTruthy();
    expect(mutate).not.toHaveBeenCalled();
  });

  it("FR-PRJ-1: sends a new project", async () => {
    render(<ProjectDialog open onClose={vi.fn()} department="OPERATIONS" />);
    type(/Project name/, "  Feedback emails ");
    type(/^Client/, "Internal");
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
    await waitFor(() => expect(mutate).toHaveBeenCalled());
    expect(mutate.mock.calls[0][0]).toEqual({
      name: "Feedback emails",
      client: "Internal",
      department: "OPERATIONS",
      workType: "CLIENT_EMAILS",
      inbox: "",
      features: [],
    });
  });

  it("adds features, each fetching its requirements from the person's email unless changed", async () => {
    render(<ProjectDialog open onClose={vi.fn()} />);
    type(/Project name/, "Ordering");
    type(/^Client/, "Client A");
    fireEvent.click(screen.getByRole("button", { name: "Add a feature" }));
    expect(screen.getByLabelText<HTMLSelectElement>("Fetch from").value).toBe("EMAIL");
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
    expect(await screen.findByText("Enter a name for the feature, or remove it.")).toBeTruthy();

    type(/^Feature 1$/, "Opening hours");
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
    const subject = screen.getByLabelText("Subject of the email");
    await waitFor(() => expect(document.activeElement).toBe(subject));
    fireEvent.change(subject, { target: { value: "Hours for the shop" } });
    fireEvent.click(screen.getByRole("button", { name: "Add another place" }));
    const second = within(screen.getByRole("group", { name: "Place 2" }));
    fireEvent.change(second.getByLabelText("Fetch from"), { target: { value: "ASANA" } });
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
    expect(await second.findByText(/Paste a link from Asana/)).toBeTruthy();
    expect(mutate).not.toHaveBeenCalled();

    const link = "https://app.asana.com/0/1/2";
    fireEvent.change(second.getByLabelText(/^Link to the Asana/), { target: { value: link } });
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
    await waitFor(() => expect(mutate).toHaveBeenCalled());
    expect(mutate.mock.calls[0][0].features).toEqual([
      {
        title: "Opening hours",
        requirementSources: [
          { kind: "EMAIL", subject: "Hours for the shop", reference: MY_EMAIL },
          { kind: "ASANA", subject: "", reference: link },
        ],
      },
    ]);
  });

  it("FR-PRJ-1: starts from the saved values when editing", () => {
    const project = {
      id: "1",
      name: "UI kit",
      client: "Client A",
      department: "DESIGN",
      workType: "DOCUMENTS",
      inbox: null,
    } as Project;
    render(<ProjectDialog open onClose={vi.fn()} project={project} />);
    expect(screen.getByLabelText<HTMLInputElement>("Project name").value).toBe("UI kit");
    expect(workType()).toBe("DOCUMENTS");
    expect(screen.getByRole("button", { name: "Save changes" })).toBeTruthy();
    // Features have their own page once the project exists.
    expect(screen.queryByRole("button", { name: "Add a feature" })).toBeNull();
  });
});
