import { expect, test } from "@playwright/test";

test("a mobile reader can download a map and restore a private copy", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/map/consciousness");
  const exportAction = page.getByRole("button", { name: "Export map" });
  await expect(exportAction).toBeInViewport();
  await expect(page.getByRole("button", { name: "Share map" })).toBeInViewport();
  await exportAction.click();
  const file = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download JSON" }).click();
  const path = await (await file).path();
  await page.goto("/?scope=mine");
  await page.getByRole("button", { name: "Import JSON" }).click();
  const input = page.locator('input[type="file"]');
  await input.setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  const restore = page.getByRole("button", { name: "Restore private copy" });
  await restore.click();
  const dialog = page.getByRole("dialog", { name: "Restore a map" });
  await expect(dialog.getByRole("alert")).toContainText("Rabbit Hole JSON export");
  await input.setInputFiles(path);
  await restore.click();
  await expect(page.getByRole("button", { name: "Add a connection" })).toBeVisible();
  const target = new URL(page.url()).pathname.replace(/^\/map\//, "/api/maps/");
  try {
    const { map } = await (await page.request.get(target)).json();
    expect(map.isPublic).toBe(false);
    expect(map.isOwner).toBe(true);
    expect(map.nodes).toHaveLength(7);
    expect(map.nodes.find((n: { title: string }) => n.title === "Lucid dreaming").sourceUrl).toContain(
      "Lucid_dream",
    );
    expect(map.id).not.toBe("consciousness");
  } finally {
    await page.request.delete(target);
  }
});
