import { expect, test } from "@playwright/test";
import { createProject, expectAccessible, expectNoSidewaysScroll, signIn } from "./helpers";

const unique = (name: string) => `${name} ${Date.now()}-${Math.round(Math.random() * 1e6)}`;

test("create a project, edit it, and find it again", async ({ page }) => {
  const name = unique("UI kit");
  await page.goto("/sign-in");
  await signIn(page, "clement");
  await createProject(page, name);
  await expect(page).toHaveURL(/\/p\/[0-9a-f-]{36}\/overview$/);

  await page.getByRole("button", { name: "Edit project" }).click();
  const form = page.getByRole("dialog", { name: "Edit project" });
  await form.getByLabel("Project inbox").fill("ui-kit");
  await form.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("definition").filter({ hasText: "ui-kit" })).toBeVisible();

  // Sections keep the project, and the address can be shared.
  await page.getByRole("link", { name: "Bugs" }).click();
  await expect(page).toHaveURL(/\/bugs$/);
  await expect(page).toHaveTitle("Bugs · GR OS");

  // The department filter hides it from other departments' lists.
  await page.goto("/?dept=DESIGN");
  await expect(page.getByRole("link", { name: `Open ${name}` })).toBeVisible();
  await page.getByRole("link", { name: /^Accounting/ }).click();
  await expect(page.getByRole("heading", { name: "Accounting projects" })).toBeVisible();
  await expect(page.getByRole("link", { name: `Open ${name}` })).toHaveCount(0);
});

test("a new project can start with features, and where to fetch their requirements", async ({
  page,
}) => {
  const name = unique("Ordering");
  const meet = "https://drive.google.com/file/d/1/view";
  await page.goto("/sign-in");
  await signIn(page, "cedrick");
  await page.getByLabel("Project", { exact: true }).selectOption("New project…");
  const form = page.getByRole("dialog", { name: "New project" });
  await form.getByLabel("Project name").fill(name);
  await form.getByLabel("Client").fill("Client A");
  await form.getByLabel("Project inbox").fill("client-a@example.com");

  await form.getByRole("button", { name: "Add a feature" }).click();
  await expect(form.getByLabel("Feature 1", { exact: true })).toBeFocused();
  await form.getByLabel("Feature 1", { exact: true }).fill("Opening hours");
  // Email comes first without asking. Add a Google Meet recording and Asana.
  await expect(form.getByLabel("Fetch from")).toHaveValue("EMAIL");
  await form.getByLabel("Subject of the email").fill("Hours for the shop");
  await form.getByRole("button", { name: "Add another place" }).click();
  await form.getByRole("button", { name: "Add another place" }).click();
  const recording = form.getByRole("group", { name: "Place 2" });
  await recording.getByLabel("Fetch from").selectOption("Meeting recording");
  await recording.getByLabel("Name of the meeting").fill("Kick-off");
  await recording.getByLabel("Link to the recording").fill(meet);
  const asana = form.getByRole("group", { name: "Place 3" });
  await asana.getByLabel("Fetch from").selectOption("Asana");
  await asana.getByLabel("Link to the Asana").fill("https://example.com");
  await form.getByRole("button", { name: "Create project" }).click();
  await expect(asana.getByText("Paste a link from Asana")).toBeVisible();
  await expect(asana.getByLabel("Link to the Asana")).toBeFocused();
  await asana.getByLabel("Link to the Asana").fill("https://app.asana.com/0/1/2");
  await form.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();

  await page.getByRole("link", { name: "Features 1 in total" }).click();
  await page.getByRole("link", { name: "Opening hours" }).click();
  await expect(page.getByText("Hours for the shop")).toBeVisible();
  await expect(page.getByText("In the mailbox of cedrick@growrwanda.com")).toBeVisible();
  await expect(page.getByRole("link", { name: meet })).toHaveAttribute("href", meet);

  // They can be changed later, on the feature.
  await page.getByRole("button", { name: "Edit feature" }).click();
  const edit = page.getByRole("dialog", { name: "Edit F-1" });
  await edit.getByRole("button", { name: "Remove place 2" }).click();
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("link", { name: meet })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "https://app.asana.com/0/1/2" })).toBeVisible();
});

test("Escape closes the form and gives focus back", async ({ page }) => {
  await page.goto("/sign-in");
  await signIn(page, "kay");
  await createProject(page, unique("Focus"));
  const edit = page.getByRole("button", { name: "Edit project" });
  await edit.click();
  await expect(page.getByRole("dialog", { name: "Edit project" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(edit).toBeFocused();
});

for (const [size, viewport] of Object.entries({
  "360px phone": { width: 360, height: 740 },
  desktop: { width: 1280, height: 800 },
})) {
  test(`accessible and fits on a ${size}`, async ({ page }, info) => {
    const check = async (name: string) => {
      await expectAccessible(page);
      await expectNoSidewaysScroll(page);
      await info.attach(name, { body: await page.screenshot(), contentType: "image/png" });
      if (process.env.SCREENSHOTS) {
        await page.screenshot({ path: `${process.env.SCREENSHOTS}/${name}-${viewport.width}.png` });
      }
    };
    await page.setViewportSize(viewport);
    await page.goto("/sign-in");
    await check("sign-in");

    await signIn(page, "queen");
    await expect(page.getByRole("banner").getByText("Queen")).toBeVisible();
    await createProject(page, unique("A project with quite a long name to wrap"), "Operations");
    await check("overview");

    await page.getByLabel("Project", { exact: true }).selectOption("New project…");
    const form = page.getByRole("dialog", { name: "New project" });
    await form.getByRole("button", { name: "Add a feature" }).click();
    await form.getByRole("button", { name: "Add another place" }).click();
    await form.getByLabel("Fetch from").last().selectOption("Meeting recording");
    await form.getByLabel("Link to the recording").scrollIntoViewIfNeeded();
    await check("dialog");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Your account" }).click();
    await expect(page.getByRole("dialog", { name: "Your account" })).toBeVisible();
    await check("account");
    await page.keyboard.press("Escape");

    await page.goto("/");
    await expect(page.getByRole("link", { name: /^Open / }).first()).toBeVisible();
    await check("projects");
    // Brand guide §3: page titles are 28px at weight 600, not the browser's bold.
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("font-weight", "600");
  });
}
