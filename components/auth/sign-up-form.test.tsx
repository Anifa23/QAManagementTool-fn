import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createAccount } from "@/app/(auth)/sign-up/actions";
import { SignUpForm } from "./sign-up-form";

vi.mock("@/app/(auth)/sign-up/actions", () => ({ createAccount: vi.fn() }));

describe("SignUpForm", () => {
  const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
  const send = () => fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  const typed = {
    "Your name": "Eric",
    Email: "eric@growrwanda.com",
    Department: "ACCOUNTING",
    "Job title": "Accountant",
    Password: "four words are easy",
    "Password again": "four words are easy",
  };

  it("says what is missing instead of sending it", async () => {
    render(<SignUpForm next="/" />);
    send();
    expect(await screen.findByText("Enter your name.")).toBeTruthy();
    expect(screen.getByText("Choose your department.")).toBeTruthy();
    expect(createAccount).not.toHaveBeenCalled();
  });

  it("says why an account was refused, and keeps everything that was typed", async () => {
    vi.mocked(createAccount).mockResolvedValue("There's already an account with that email.");
    render(<SignUpForm next="/p/1/bugs" />);
    for (const [label, value] of Object.entries(typed)) {
      fireEvent.change(field(label), { target: { value } });
    }
    send();
    expect((await screen.findByRole("alert")).textContent).toMatch(/already an account/);
    for (const [label, value] of Object.entries(typed)) expect(field(label).value).toBe(value);

    const [, sent] = vi.mocked(createAccount).mock.calls[0];
    expect(Object.fromEntries(sent)).toMatchObject({
      email: "eric@growrwanda.com",
      department: "ACCOUNTING",
      next: "/p/1/bugs",
    });
  });
});
