import { test, expect } from "@playwright/test";

test("demo: browse, update milestones, save a link, archive and restore", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the demo workspace" })
    .click();
  await expect(
    page.getByRole("heading", { name: "A good day for good work." }),
  ).toBeVisible();
  await page.getByRole("link", { name: /A quieter kind of luxury/ }).click();
  await page
    .getByRole("button", { name: "Complete Present the brand system" })
    .click();
  await expect(
    page.getByRole("button", { name: "Reopen Present the brand system" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Reopen Present the brand system" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Add milestone", exact: true })
    .click();
  await page.getByLabel("Milestone name").fill("Launch review");
  await page.getByLabel("Due date", { exact: true }).fill("2027-06-12");
  await page
    .getByRole("button", { name: "Add milestone", exact: true })
    .last()
    .click();
  await expect(
    page.getByRole("heading", { name: "Launch review" }),
  ).toBeVisible();
  await page.getByRole("tab", { name: /Deliverables/ }).click();
  await page.getByRole("button", { name: "Add delivery link" }).click();
  await page.getByLabel("Delivery title").fill("Final identity");
  await page
    .getByLabel("Link", { exact: true })
    .last()
    .fill("https://example.com/identity");
  await page.getByRole("button", { name: "Save link" }).click();
  await expect(
    page.getByRole("heading", { name: "Final identity" }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Overview" }).click();
  await page.getByRole("button", { name: "Archive this project" }).click();
  await page
    .getByRole("button", { name: "Archive project", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Good work, kept safe." }),
  ).toBeVisible();
  await page.getByRole("link", { name: /A quieter kind of luxury/ }).click();
  await page
    .getByRole("button", { name: "Restore project", exact: true })
    .click();
  await expect(page.getByText("This project is archived.")).not.toBeVisible();
});

test("new account: create and edit client/project, filter, sign out and back in", async ({
  page,
}) => {
  const email = `browser-${Date.now()}@example.com`;
  await page.goto("/");
  await page
    .getByRole("button", { name: "Create an account", exact: true })
    .click();
  await page.getByLabel("Your name").fill("Test Designer");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("StudioPassword123!");
  await page.getByRole("button", { name: "Create your workspace" }).click();
  await expect(
    page.getByRole("heading", { name: "A good day for good work." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Clients", exact: true }).click();
  await page.getByRole("button", { name: "Add client", exact: true }).click();
  await page.getByLabel("Full name").fill("Jamie Lane");
  await page.getByLabel("Company or studio").fill("Lane Studio");
  await page.getByLabel("Email address").fill("jamie@example.com");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Add client" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Lane Studio" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Edit Jamie Lane" }).click();
  await page.getByLabel("Notes").fill("Prefers a Friday review.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page.getByRole("article").getByText("Prefers a Friday review."),
  ).toBeVisible();
  await page.getByRole("link", { name: /^Projects/ }).click();
  await page.getByRole("button", { name: "New project" }).click();
  await page.getByLabel("Project name").fill("A considered launch");
  await page.getByLabel("Budget (USD)").fill("5400");
  await page.getByLabel("Target delivery").fill("2027-07-15");
  await page.getByLabel("The brief").fill("Create a complete visual identity.");
  await page
    .getByRole("button", { name: "Create project", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "A considered launch" }),
  ).toBeVisible();
  await page.getByLabel("Project status").selectOption("In progress");
  await expect(page.getByRole("status")).toContainText(
    "Project status updated.",
  );
  await page.getByRole("link", { name: "All projects", exact: true }).click();
  await page.getByRole("button", { name: "List view" }).click();
  await page.getByLabel("Search projects").fill("no-match");
  await expect(
    page.getByRole("heading", { name: "No projects found." }),
  ).toBeVisible();
  await page.getByLabel("Search projects").fill("considered");
  await expect(
    page.getByRole("link", { name: "A considered launch" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Sign out" })
    .evaluate((el) => el.click());
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("StudioPassword123!");
  await page.getByRole("button", { name: "Enter your workspace" }).click();
  await expect(
    page.getByRole("link", { name: /A considered launch/ }),
  ).toBeVisible();
});

test("mobile navigation and dialog keyboard access", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the demo workspace" })
    .click();
  await expect(
    page.getByRole("heading", { name: "A good day for good work." }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "Schedule", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "One step closer to something good." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: /^Projects/ }).click();
  await page.getByRole("button", { name: "New project" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByLabel("Project name").focus();
  await expect(page.getByLabel("Project name")).toBeFocused();
  await page.keyboard.type("Keyboard accessible project");
  await expect(page.getByLabel("Project name")).toHaveValue(
    "Keyboard accessible project",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});
