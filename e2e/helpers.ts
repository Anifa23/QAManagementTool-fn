import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { TEAM_PASSWORD } from "./settings";

export async function signIn(page: Page, mailbox = "habib", password = TEAM_PASSWORD) {
  await page.getByLabel("Email").fill(`${mailbox}@growrwanda.com`);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

/** Creates a project through the header, and waits until it is open. */
export async function createProject(page: Page, name: string, department = "Design") {
  await page.getByLabel("Project", { exact: true }).selectOption("New project…");
  const form = page.getByRole("dialog", { name: "New project" });
  await form.getByLabel("Project name").fill(name);
  await form.getByLabel("Client").fill("Client A");
  await form.getByLabel("Department").selectOption(department);
  await form.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
}

/** NFR-UX-2: no WCAG 2.1 AA problems that axe can find. */
export async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("nextjs-portal") // Next.js's own dev tools button
    .analyze();
  expect(
    violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(" | ")}`),
  ).toEqual([]);
}

/** NFR-UX-3: the page itself never scrolls sideways. */
export async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
}
