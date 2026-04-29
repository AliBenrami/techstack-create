import { expect, test } from "@playwright/test";

test("renders the builder and supports the core stack flow", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByText("Mode", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Custom stack" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Generate stack" })).toBeVisible();

  await page.getByRole("button", { name: /AI tech stack/i }).click();
  await expect(page.locator("#ai")).toBeVisible();

  await page.getByPlaceholder("Filter technologies").fill("anthr");
  await page.locator("#ai").click();
  const anthropicButton = page.getByRole("button", {
    name: /Anthropic Claude model platform\./i,
  });
  await anthropicButton.click();
  await expect(anthropicButton).toHaveAttribute("aria-pressed", "true");

  await page.getByPlaceholder("Filter technologies").fill("");
  await page
    .getByPlaceholder("Describe the stack")
    .fill("An AI support app with Vercel on the front end, Railway for APIs, pnpm workspaces, and Playwright for scripted browser automation.");
  await page.getByRole("button", { name: "Generate stack" }).click();

  await expect(page.getByText(/recommendation ready/i)).toBeVisible();
  await page.locator("#automation").click();
  await expect(
    page.getByRole("button", { name: /Playwright \(Automation\) Browser scripting and smoke flows\./i }),
  ).toBeVisible();
  await page.locator("#backend-deploy").click();
  await expect(
    page.getByRole("button", { name: /Railway Managed app and database deploys\./i }),
  ).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download SVG" }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toContain("stack-atlas.svg");

  await page.screenshot({
    fullPage: true,
    path: "output/playwright/stack-atlas-home.png",
  });
});
