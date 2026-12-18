import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { expectAccessible, signIn } from "./helpers";
import { API_REPO, DATABASE_URL } from "./settings";

test("a shared link survives signing in (FR-NAV-6)", async ({ page }) => {
  await page.goto("/?dept=DESIGN");
  await expect(page).toHaveURL(/\/sign-in$|\/sign-in\?/);
  await page.goto("/p/7d1c4c1e-6a0e-4b8e-9d0c-0c6a0f1f2a3b/bugs?dept=DESIGN");
  await expect(page).toHaveURL(/\/sign-in\?next=/);
  await signIn(page);
  await expect(page).toHaveURL("/p/7d1c4c1e-6a0e-4b8e-9d0c-0c6a0f1f2a3b/bugs?dept=DESIGN");
  await expect(page.getByText("We couldn't find that project.")).toBeVisible();
});

test("a wrong email or password is refused with the same answer", async ({ page }) => {
  await page.goto("/sign-in");
  const answer = page.getByRole("alert").filter({ hasText: "don't match" });
  await signIn(page, "stranger");
  await expect(answer).toBeVisible();
  // The email stays, so only the password has to be typed again.
  await expect(page.getByLabel("Email")).toHaveValue("stranger@growrwanda.com");
  await expect(page.getByLabel("Password")).toHaveValue("");
  await signIn(page, "uzziel", "not the password");
  await expect(page.getByLabel("Email")).toHaveValue("uzziel@growrwanda.com");
  await expect(answer).toBeVisible();
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in/);
});

test("a sign-in can't be used to send someone to another site", async ({ page }) => {
  await page.goto("/sign-in?next=https://evil.example.com");
  await signIn(page);
  await expect(page).toHaveURL("/");
});

test("signing out ends the session and clears what was on screen", async ({ page }) => {
  await page.goto("/sign-in");
  await signIn(page);
  await expect(page.getByRole("banner").getByText("Habib")).toBeVisible();
  await expect(page.getByRole("banner").getByText("Engineering", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByText("You're signed out.")).toBeVisible();
  expect((await page.request.get("/api/token")).status()).toBe(401);
  await page.goBack();
  await expect(page).toHaveURL(/\/sign-in/);
});

test("a new password from an admin, changed by its owner, ends other sessions", async ({
  page,
  browser,
}) => {
  // An admin runs this for someone who has no password, or has forgotten it.
  const output = execFileSync("pnpm", ["user:password", "patriote@growrwanda.com"], {
    cwd: API_REPO,
    env: { ...process.env, DATABASE_URL },
    encoding: "utf8",
  });
  const issued = /: (\S{19})$/m.exec(output)?.[1];
  expect(issued).toBeDefined();

  const elsewhere = await (await browser.newContext()).newPage();
  for (const tab of [elsewhere, page]) {
    await tab.goto("/sign-in");
    await signIn(tab, "patriote", issued);
    await expect(tab.getByRole("banner").getByText("Patriote")).toBeVisible();
  }

  await page.getByRole("button", { name: "Your account" }).click();
  const form = page.getByRole("dialog", { name: "Your account" });
  await form.getByLabel("Current password").fill("not this one");
  await form.getByLabel("New password", { exact: true }).fill("four words are easy");
  await form.getByLabel("New password again").fill("four words are hard");
  await form.getByRole("button", { name: "Change password" }).click();
  await expect(form.getByText("The two new passwords don't match.")).toBeVisible();
  await form.getByLabel("New password again").fill("four words are easy");
  await form.getByRole("button", { name: "Change password" }).click();
  await expect(form.getByText("Your current password isn't right.")).toBeVisible();
  await expectAccessible(page);
  await form.getByLabel("Current password").fill(issued!);
  await form.getByRole("button", { name: "Change password" }).click();

  await expect(page.getByText("Your password is changed.")).toBeVisible();
  await signIn(page, "patriote", "four words are easy");
  await expect(page.getByRole("banner").getByText("Patriote")).toBeVisible();

  await elsewhere.reload();
  await elsewhere.getByRole("button", { name: "Sign in again" }).click();
  await expect(elsewhere).toHaveURL(/\/sign-in$/);
  await signIn(elsewhere, "patriote", issued);
  await expect(elsewhere.getByRole("alert").filter({ hasText: "don't match" })).toBeVisible();
});
