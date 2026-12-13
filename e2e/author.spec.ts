import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("a reader remixes a published branch and keeps it after the original disappears", async ({
  page,
  browser,
  baseURL,
}) => {
  const title = "Night sky " + randomUUID();
  const guest = await browser.newContext({ baseURL });
  const reader = await guest.newPage();
  const owned: [typeof page, string][] = [];
  try {
    await page.goto("/");
    await page.getByRole("button", { name: "New rabbit hole" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("textbox").first().fill(title);
    await dialog.getByRole("button", { name: /create/i }).click();
    await expect(page).toHaveURL(/\/map\//);
    const mapPath = new URL(page.url()).pathname;
    const resource = (path: string) => path.replace(/^\/map\//, "/api/maps/");
    owned.push([page, mapPath]);
    await page.getByRole("button", { name: "Add a connection" }).click();
    await dialog.getByRole("textbox").first().fill("Auroras");
    await dialog.getByRole("button", { name: "Connect this idea" }).click();
    await expect(page.getByRole("heading", { name: "Auroras" })).toBeVisible();
    const hidden = await reader.request.get(resource(mapPath));
    expect(hidden.status()).toBe(404);
    expect(await hidden.json()).toHaveProperty("error");
    await page.getByRole("button", { name: "Share map" }).click();
    await page.getByRole("switch", { name: "Publish map" }).click();
    await expect(page.getByRole("switch")).toBeChecked();
    await reader.goto(mapPath);
    await reader.getByRole("button", { name: "Remix this map" }).click();
    await expect(reader.getByRole("button", { name: "Add a connection" })).toBeVisible();
    const copyPath = new URL(reader.url()).pathname;
    expect(copyPath).not.toBe(mapPath);
    owned.push([reader, copyPath]);
    expect((await page.request.delete(resource(mapPath))).ok()).toBeTruthy();
    await reader.reload();
    await expect(reader.getByRole("button", { name: /Auroras/ }).first()).toBeVisible();
    expect((await page.request.get(resource(copyPath))).status()).toBe(404);
  } finally {
    for (const [tab, path] of owned) await tab.request.delete(path.replace(/^\/map\//, "/api/maps/"));
    await guest.close();
  }
});
