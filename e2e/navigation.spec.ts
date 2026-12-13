import { test, expect } from "@playwright/test";

test("a keyboard user can find a topic and reopen its deep link", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const card = page.locator('a[href="/map/consciousness"]').first();
  await expect(card).toBeVisible();
  await page.screenshot({ path: info.outputPath("discover.png") });
  await page.keyboard.press("/");
  await expect(page.getByRole("textbox", { name: "Search maps" })).toBeFocused();
  await card.click();
  const find = page.getByRole("button", { name: "Find a topic in this map" });
  await expect(find).toBeVisible();
  await page.screenshot({ path: info.outputPath("graph.png") });
  await find.click();
  const dialog = page.getByRole("dialog", { name: "Find a topic" });
  await dialog.getByRole("textbox").fill("Qualia");
  await dialog.getByRole("textbox").press("Enter");
  await expect(page).toHaveURL(/#topic=consciousness-/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Qualia" })).toBeVisible();
  await page.getByRole("button", { name: /Qualia/ }).press("ArrowLeft");
  await expect(page.getByRole("heading", { name: "The hard problem" })).toBeVisible();
});

test("mobile discovery and graph controls fit the viewport", async ({ page }, info) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const card = page.locator('a[href="/map/deep-ocean"]').first();
  await expect(card).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(360);
  await page.screenshot({ path: info.outputPath("phone.png") });
  await card.click();
  await expect(page.getByRole("button", { name: "Remix this map" })).toBeInViewport({ ratio: 0.98 });
  await expect(page.getByRole("button", { name: "Export map" })).toBeInViewport();
  await page.screenshot({ path: info.outputPath("phone-map.png") });
  const links = page.getByRole("navigation", { name: "Connected topics" });
  await links.getByRole("button", { name: "Hydrothermal vents" }).click();
  await expect(page.getByRole("heading", { name: "Hydrothermal vents" })).toBeFocused();
  await links.getByRole("button", { name: "The deep ocean" }).click();
  await expect(page.getByRole("heading", { name: "The deep ocean" })).toBeFocused();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(360);
});
