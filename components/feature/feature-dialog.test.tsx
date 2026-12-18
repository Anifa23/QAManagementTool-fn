import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useMe } from "@/hooks/use-me";
import { useTeam } from "@/hooks/use-team";
import { useSaveFeature } from "@/hooks/use-tracking";
import type { Feature } from "@/types";
import { FeatureDialog } from "./feature-dialog";

vi.mock("@/hooks/use-me", () => ({ useMe: vi.fn() }));
vi.mock("@/hooks/use-team", () => ({ useTeam: vi.fn() }));
vi.mock("@/hooks/use-tracking", () => ({ useSaveFeature: vi.fn() }));

const habib = { id: "habib", name: "Habib", email: "habib@growrwanda.com" };

describe("FeatureDialog", () => {
  const mutate = vi.fn();
  beforeEach(() => {
    vi.mocked(useMe).mockReturnValue({ data: habib } as ReturnType<typeof useMe>);
    vi.mocked(useTeam).mockReturnValue({ data: [habib] } as ReturnType<typeof useTeam>);
    vi.mocked(useSaveFeature).mockReturnValue({ mutate } as unknown as ReturnType<
      typeof useSaveFeature
    >);
  });

  const show = (feature?: Feature) =>
    render(<FeatureDialog open onClose={vi.fn()} projectId="p" feature={feature} />);
  const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
  const type = (label: string, value: string) =>
    fireEvent.change(field(label), { target: { value } });
  const submit = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

  it("asks for the name, then for the email's subject, and moves the cursor there", async () => {
    show();
    submit("Add feature");
    expect(await screen.findByText("Enter a name for the feature.")).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(field("Feature name")));

    type("Feature name", "Opening hours");
    submit("Add feature");
    await waitFor(() => expect(document.activeElement).toBe(field("Subject of the email")));
    expect(screen.getByText(/^Enter the subject of the email/)).toBeTruthy();
    expect(mutate).not.toHaveBeenCalled();
  });

  it("sends the subject with the person's own mailbox, and the rest is optional", async () => {
    show();
    expect(field("Mailbox").value).toBe(habib.email);
    type("Feature name", "Opening hours");
    type("Subject of the email", " Re: hours for the shop ");
    submit("Add feature");
    await waitFor(() => expect(mutate).toHaveBeenCalled());
    expect(mutate.mock.calls[0][0]).toEqual({
      title: "Opening hours",
      description: "",
      requirementSources: [
        { kind: "EMAIL", subject: "Re: hours for the shop", reference: habib.email },
      ],
      acceptance: [],
      status: "REQUESTED",
      priority: "MEDIUM",
      ownerId: null,
      openQuestion: "",
    });
  });

  it("a recording asks for the name of the meeting, and going back to email starts afresh", () => {
    show();
    type("Mailbox", "info@growrwanda.com");
    type("Fetch from", "RECORDING");
    expect(field("Name of the meeting").value).toBe("");
    expect(field("Link to the recording or transcript (optional)").value).toBe("");
    type("Fetch from", "EMAIL");
    expect(field("Mailbox").value).toBe(habib.email);
  });

  it("keeps a colleague's mailbox when someone else edits the feature", () => {
    show({
      id: "f",
      num: 3,
      title: "Opening hours",
      acceptance: [],
      requirementSources: [{ kind: "EMAIL", subject: "Hours", reference: "anifa@growrwanda.com" }],
    } as unknown as Feature);
    expect(field("Subject of the email").value).toBe("Hours");
    expect(field("Mailbox").value).toBe("anifa@growrwanda.com");
    fireEvent.click(screen.getByRole("button", { name: "Add another place" }));
    expect(
      screen.getAllByLabelText<HTMLInputElement>("Mailbox").map((input) => input.value),
    ).toEqual(["anifa@growrwanda.com", habib.email]);
  });
});
