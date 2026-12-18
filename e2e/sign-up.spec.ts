import { expect, test, type Page } from "@playwright/test";
import { expectAccessible, expectNoSidewaysScroll, signIn } from "./helpers";

const PASSWORD = "four words are easy";
const LINK = "/p/7d1c4c1e-6a0e-4b8e-9d0c-0c6a0f1f2a3b/bugs?dept=DESIGN";

/** Nobody has used this name or email before: the test database keeps people between runs. */
const unusedName = () => `new-${crypto.randomUUID().slice(0, 8)}`;

async function fillIn(page: Page, mailbox: string, name = mailbox) {
  await page.getByLabel("Your name").fill(name);
  await page.getByLabel("Email").fill(`${mailbox}@growrwanda.com`);
  await page.getByLabel("Department").selectOption("Accounting");
  await page.getByLabel("Job title").fill("Accountant");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Password again").fill(PASSWORD);
}
const create = (page: Page) => page.getByRole("button", { name: "Create account" }).click();
const refusal = (page: Page, text: string) => page.getByRole("alert").filter({ hasText: text });

test("someone with a shared link creates an account, and lands on that link", async ({ page }) => {
  const name = unusedName();
  await page.goto(LINK);
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await fillIn(page, name);
  await create(page);

  await expect(page).toHaveURL(LINK);
  const header = page.getByRole("banner");
  await expect(header.getByText(name)).toBeVisible();
  await expect(header.getByText("Accounting", { exact: true })).toBeVisible();

  // Someone who is signed in has no use for the sign-up page.
  await page.goto("/sign-up");
  await expect(page).toHaveURL("/");

  await page.getByRole("button", { name: "Sign out" }).click();
  await signIn(page, name, PASSWORD);
  await expect(header.getByText(name)).toBeVisible();
});

test("a refused sign-up says why, and keeps what was typed", async ({ page }) => {
  await page.goto("/sign-up");
  await create(page);
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeFocused();

  await fillIn(page, "habib", unusedName());
  await page.getByLabel("Password again").fill("four words are hard");
  await create(page);
  await expect(page.getByText("The two passwords don't match.")).toBeVisible();

  // Habib is on the team already, so nobody else can sign up as them.
  await page.getByLabel("Password again").fill(PASSWORD);
  await create(page);
  await expect(refusal(page, "already an account with that email")).toBeVisible();
  await expect(page.getByLabel("Department")).toHaveValue("ACCOUNTING");
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue(PASSWORD);

  await page.getByLabel("Email").fill("someone@gmail.com");
  await create(page);
  await expect(refusal(page, "Use an @growrwanda.com email")).toBeVisible();

  await page.getByLabel("Email").fill(`${unusedName()}@growrwanda.com`);
  await page.getByLabel("Your name").fill("HABIB");
  await create(page);
  await expect(refusal(page, "Add your last name")).toBeVisible();
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in/);
});

test.describe("before the page is ready", () => {
  test.use({ javaScriptEnabled: false });

  test("the form still works, and the password stays out of the address", async ({ page }) => {
    await page.goto("/sign-up");
    await fillIn(page, "habib", unusedName());
    await create(page);
    await expect(refusal(page, "already an account with that email")).toBeVisible();
    expect(page.url()).not.toContain("password");

    await fillIn(page, unusedName());
    await create(page);
    await expect(page).toHaveURL("/");
    expect((await page.request.get("/api/token")).status()).toBe(200);
  });
});

for (const [size, viewport] of Object.entries({
  "360px phone": { width: 360, height: 740 },
  desktop: { width: 1280, height: 800 },
})) {
  test(`signing up and in is accessible on a ${size}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/sign-in");
    await expectAccessible(page);
    await expectNoSidewaysScroll(page);

    await page.goto("/sign-up");
    await expectAccessible(page);
    await create(page);
    await expect(page.getByText("Choose your department.")).toBeVisible();
    await expectAccessible(page);
    await expectNoSidewaysScroll(page);
  });
}
