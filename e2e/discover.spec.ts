import { expect, test } from "@playwright/test";

test("a reader can discover a seeded map, explore and return", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox", { name: "Search maps" }).fill("conscious");
  await page.locator('a[href="/map/consciousness"]').first().click();
  await expect(page.getByRole("heading", { name: "What makes us conscious?" })).toBeVisible();
  await page
    .getByRole("button", { name: /Lucid dreaming/i })
    .first()
    .click();
  await expect(page.getByRole("heading", { name: "Lucid dreaming" })).toBeVisible();
  await expect(page.getByRole("link", { name: /source/i }).first()).toHaveAttribute(
    "href",
    /wikipedia.org/,
  );
  await page.goBack();
  await expect(page.getByRole("textbox", { name: "Search maps" })).toBeVisible();
});
