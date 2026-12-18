import { expect, test, type Browser, type Page } from "@playwright/test";
import { createProject, expectAccessible, expectNoSidewaysScroll, signIn } from "./helpers";

const unique = (name: string) => `${name} ${Date.now()}-${Math.round(Math.random() * 1e6)}`;
const row = (page: Page, text: string) => page.getByRole("row").filter({ hasText: text });
const dialog = (page: Page, name: string) => page.getByRole("dialog", { name });
/** The sections also carry badge counts, so match the start of the name. */
const openSection = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Project sections" })
    .getByRole("link", { name: new RegExp(`^${name}`) })
    .click();

async function start(page: Page, mailbox: string, project: string) {
  await page.goto("/sign-in");
  await signIn(page, mailbox);
  await createProject(page, unique(project), "Engineering");
}

async function addFeature(page: Page, title: string, criteria = "") {
  await openSection(page, "Features");
  await page.getByRole("button", { name: "New feature" }).click();
  const form = dialog(page, "New feature");
  await form.getByLabel("Feature name").fill(title);
  await form.getByLabel("Subject of the email").fill(`About ${title}`);
  await form.getByLabel("Acceptance criteria").fill(criteria);
  await form.getByRole("button", { name: "Add feature" }).click();
  await expect(page.getByRole("link", { name: title })).toBeVisible();
}

async function colleague(browser: Browser, mailbox: string, path: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(path);
  await signIn(page, mailbox);
  return page;
}

test("a feature is added on the project's own page, and says which email it comes from", async ({
  page,
  browser,
}) => {
  await start(page, "habib", "Own page");
  await expect(page.getByText("No features yet.")).toBeVisible();
  await page.getByRole("button", { name: "Add a feature" }).click();
  const form = dialog(page, "New feature");
  await form.getByLabel("Feature name").fill("Opening hours");

  // Habib's own mailbox is the default. Which email it is has to be asked.
  await expect(form.getByLabel("Mailbox")).toHaveValue("habib@growrwanda.com");
  await form.getByRole("button", { name: "Add feature" }).click();
  await expect(form.getByText("Enter the subject of the email")).toBeVisible();
  await expect(form.getByLabel("Subject of the email")).toBeFocused();
  await form.getByLabel("Subject of the email").fill("Re: Hours for the shop");
  await form.getByRole("button", { name: "Add feature" }).click();
  await expect(form).toHaveCount(0);

  // It is on the same page straight away, and a colleague sees where to look.
  await page.getByRole("link", { name: "F-1 Opening hours" }).click();
  await expect(page.getByText("Re: Hours for the shop")).toBeVisible();
  const anifa = await colleague(browser, "anifa", new URL(page.url()).pathname);
  await expect(anifa.getByText("Re: Hours for the shop")).toBeVisible();
  await expect(anifa.getByText("In the mailbox of habib@growrwanda.com")).toBeVisible();

  // Anifa adds the call it was discussed in. The email stays in Habib's mailbox.
  await anifa.getByRole("button", { name: "Edit feature" }).click();
  const edit = dialog(anifa, "Edit F-1");
  await expect(edit.getByLabel("Mailbox")).toHaveValue("habib@growrwanda.com");
  await edit.getByRole("button", { name: "Add another place" }).click();
  const place = edit.getByRole("group", { name: "Place 2" });
  await expect(place.getByLabel("Mailbox")).toHaveValue("anifa@growrwanda.com");
  await place.getByLabel("Fetch from").selectOption("Meeting recording");
  await place.getByLabel("Name of the meeting").fill("Kick-off with Client A");
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(anifa.getByText("Kick-off with Client A")).toBeVisible();
  await expect(anifa.getByText("In the mailbox of habib@growrwanda.com")).toBeVisible();
});

test("§15 critical flow: a failed test becomes a bug that someone else verifies", async ({
  page,
  browser,
}) => {
  await start(page, "habib", "Ordering");
  await addFeature(page, "Opening hours", "Closed at 21:00\nOpen at 08:00");

  // FR-FEA-6: not done yet, and the message says why.
  const status = page.getByLabel("Status of F-1");
  await status.selectOption("Done");
  await expect(page.getByRole("alert").filter({ hasText: "F-1" })).toHaveText(
    "F-1 can't be done yet: it has no test cases.",
  );
  await expect(status).toHaveValue("REQUESTED");

  // Moving a card keeps the keyboard focus on it.
  await status.selectOption("In QA");
  const inQa = page.getByRole("region", { name: "In QA" });
  await expect(inQa.getByRole("link", { name: "Opening hours" })).toBeVisible();
  await expect(inQa.getByLabel("Status of F-1")).toBeFocused();

  await page.getByRole("link", { name: "Opening hours" }).click();
  await expect(page.getByText("Open at 08:00")).toBeVisible();
  await page.getByRole("button", { name: "Add a test case" }).click();
  const testForm = dialog(page, "New test case");
  await testForm.getByLabel("Title").fill("Orders stop at closing time");
  await testForm.getByLabel("Steps").fill("Order at 21:00");
  await testForm.getByLabel("Expected result").fill("Refused");
  await testForm.getByRole("button", { name: "Add test case" }).click();

  // FR-TST-9: a Fail opens the bug form, filled in.
  await row(page, "Orders stop at closing time").getByRole("button", { name: "Fail" }).click();
  const bugForm = dialog(page, "Log a bug");
  await expect(bugForm.getByLabel("What went wrong")).toHaveValue(
    "Fails: Orders stop at closing time",
  );
  await expect(bugForm.getByLabel("Details")).toHaveValue(
    "Steps:\nOrder at 21:00\n\nExpected: Refused\n\nActual: ",
  );
  await expect(bugForm.getByLabel("Severity")).toHaveValue("HIGH");
  await expect(bugForm.getByLabel("Feature")).not.toHaveValue("");
  await expect(bugForm.getByLabel("Linked test case")).not.toHaveValue("");
  await bugForm.getByRole("button", { name: "Log bug" }).click();

  const bug = row(page, "Fails: Orders stop");
  await bug.getByRole("button", { name: "Start fix" }).click();
  await expect(bug).toContainText("Habib");
  await bug.getByRole("button", { name: "Mark fixed" }).click();
  await expect(bug.getByText("You fixed this, so someone else verifies it.")).toBeVisible();
  await expect(bug.getByRole("button", { name: "Verify fix" })).toHaveCount(0);

  // Someone else opens the same link and verifies it.
  const anifa = await colleague(browser, "anifa", new URL(page.url()).pathname);
  const sameBug = row(anifa, "Fails: Orders stop");
  await sameBug.getByRole("button", { name: "Verify fix" }).click();
  await expect(sameBug).toContainText("Verified by Anifa");

  // BR-BUG-3: verifying also passed the test. Now the feature can be done.
  await anifa.getByRole("button", { name: "T-1 Orders stop at closing time" }).click();
  const runs = dialog(anifa, "T-1").getByRole("region", { name: "Last runs" });
  await expect(runs.getByRole("listitem")).toHaveText([/^Pass\s*Anifa/, /^Fail\s*Habib/]);
  await anifa.keyboard.press("Escape");
  await anifa.getByRole("link", { name: "← All features" }).click();
  await anifa.getByLabel("Status of F-1").selectOption("Done");
  const done = anifa.getByRole("region", { name: "Done" });
  await expect(done.getByRole("link", { name: "Opening hours" })).toBeVisible();
  await expect(done.getByText("1/1 tests pass")).toBeVisible();
});

test("a bug found by a client becomes a check", async ({ page }) => {
  await start(page, "kay", "Client bug");
  await openSection(page, "Bugs");
  await page.getByRole("button", { name: "Log a bug" }).click();
  const form = dialog(page, "Log a bug");
  await form.getByLabel("What went wrong").fill("Ordered after closing");
  await form.getByLabel("Found by").selectOption("Client");
  await form.getByRole("button", { name: "Log bug" }).click();
  await expect(form.getByText("Name the check that stops this happening again.")).toBeVisible();
  await form.getByLabel("What to check").fill("Closed at 21:00");
  await form.getByRole("button", { name: "Log bug" }).click();
  await expect(row(page, "Ordered after closing")).toContainText("Client");

  await openSection(page, "Test cases");
  await expect(row(page, "Closed at 21:00")).toContainText("From client correction");

  // The check can't be deleted while the bug depends on it.
  await page.getByRole("button", { name: "T-1 Closed at 21:00" }).click();
  await page.getByRole("button", { name: "Delete test case" }).click();
  await expect(page.getByRole("button", { name: "Keep it" })).toBeFocused();
  await page.getByRole("button", { name: "Delete test case" }).click();
  await expect(page.getByText(/T-1 is the check for B-1/)).toBeVisible();
});

test("failing the last test under a filter still opens the bug form", async ({ page }) => {
  await start(page, "queen", "Filters");
  await openSection(page, "Test cases");
  await page.getByRole("button", { name: "New test case" }).click();
  await dialog(page, "New test case").getByLabel("Title").fill("Only one");
  await dialog(page, "New test case").getByRole("button", { name: "Add test case" }).click();
  await expect(row(page, "Only one")).toBeVisible();

  await page.getByRole("button", { name: "Not run" }).click();
  await row(page, "Only one").getByRole("button", { name: "Fail" }).click();
  const form = dialog(page, "Log a bug");
  await expect(form.getByLabel("What went wrong")).toHaveValue("Fails: Only one");
  // The list behind it has refreshed, and the form is still there.
  await expect(page.getByText("No test cases match these filters.")).toBeAttached();
  await form.getByRole("button", { name: "Log bug" }).click();
  await expect(form).toHaveCount(0);
  // FR-NAV-3: the sidebar counts it.
  await expect(page.getByRole("link", { name: "Bugs 1 open" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Test cases 1 failing" })).toBeVisible();
});

test("deleting a feature keeps its test cases", async ({ page }) => {
  await start(page, "clement", "Delete");
  await addFeature(page, "Promo codes");
  await page.getByRole("link", { name: "Promo codes" }).click();
  await page.getByRole("button", { name: "Add a test case" }).click();
  await dialog(page, "New test case").getByLabel("Title").fill("Code applies once");
  await dialog(page, "New test case").getByRole("button", { name: "Add test case" }).click();
  await expect(row(page, "Code applies once")).toBeVisible();

  await page.getByRole("button", { name: "Delete feature" }).click();
  await page.getByRole("button", { name: "Delete feature" }).click();
  await expect(page).toHaveURL(/\/features$/);
  await expect(page.getByText("No features yet.")).toBeVisible();
  await openSection(page, "Test cases");
  await expect(row(page, "Code applies once")).toBeVisible();
});

for (const [size, viewport] of Object.entries({
  "360px phone": { width: 360, height: 740 },
  desktop: { width: 1280, height: 800 },
})) {
  test(`tracking pages are accessible and fit on a ${size}`, async ({ page }) => {
    test.slow();
    const check = async (name: string) => {
      await expectAccessible(page);
      await expectNoSidewaysScroll(page);
      if (process.env.SCREENSHOTS) {
        const path = `${process.env.SCREENSHOTS}/${name}-${viewport.width}.png`;
        await page.screenshot({ path, fullPage: true });
      }
    };
    await page.setViewportSize(viewport);
    await start(page, "queen", "Accessible");
    await page.getByRole("button", { name: "Add a feature" }).click();
    await dialog(page, "New feature").getByRole("button", { name: "Add feature" }).click();
    await expect(page.getByText("Enter the subject of the email")).toBeVisible();
    await check("feature-form");
    await page.keyboard.press("Escape");
    await addFeature(page, "Customers can see opening hours before they order", "Closed at 21:00");
    await addFeature(page, "Averyveryverylongwordwithoutanyspacesthathastobreaksomewhere");
    await page.getByLabel("Status of F-2").selectOption("Done");
    await expect(page.getByRole("alert").filter({ hasText: "F-2" })).toBeVisible();
    await check("features");
    await openSection(page, "Overview");
    await expect(page.getByRole("link", { name: "F-2 Avery" })).toBeVisible();
    await check("overview-with-features");
    await page.getByRole("link", { name: "All features" }).click();

    await page.getByRole("link", { name: "Customers can see" }).click();
    await page.getByRole("button", { name: "Add a test case" }).click();
    await dialog(page, "New test case").getByLabel("Title").fill("Orders stop at closing time");
    await check("test-form");
    await dialog(page, "New test case").getByRole("button", { name: "Add test case" }).click();
    await row(page, "Orders stop").getByRole("button", { name: "Fail" }).click();
    const form = dialog(page, "Log a bug");
    await form.getByLabel("Found by").selectOption("Client");
    await form.getByLabel("What to check").fill("Closed at 21:00 exactly");
    await check("bug-form");
    await form.getByRole("button", { name: "Log bug" }).click();
    await expect(form).toHaveCount(0);
    await row(page, "Fails: Orders stop").getByRole("button", { name: "Start fix" }).click();
    await row(page, "Fails: Orders stop").getByRole("button", { name: "Mark fixed" }).click();
    await expect(page.getByText("by Queen")).toBeVisible();
    await check("feature");

    await openSection(page, "Test cases");
    await expect(row(page, "Closed at 21:00 exactly")).toBeVisible();
    await check("tests");
    await page.getByRole("button", { name: "T-1 Orders stop at closing time" }).click();
    await expect(page.getByRole("region", { name: "Last runs" })).toBeVisible();
    await check("test-history");
    await page.keyboard.press("Escape");

    await openSection(page, "Bugs");
    await expect(row(page, "Fails: Orders stop")).toBeVisible();
    await check("bugs");
  });
}
