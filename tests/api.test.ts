import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import type { TopicMap } from "../src/lib/types";

const baseUrl = (process.env.BASE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");

class Browser {
  private cookies = new Map<string, string>();

  async request(path: string, method = "GET", body?: unknown, origin = baseUrl) {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Origin: origin,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(this.cookies.size
          ? { Cookie: [...this.cookies].map(([key, value]) => `${key}=${value}`).join("; ") }
          : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
      redirect: "error",
    });
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(";", 1)[0];
      const separator = pair.indexOf("=");
      this.cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
    }
    const text = await response.text();
    let json: Record<string, any>;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(`${method} ${path} returned non-JSON (${response.status}): ${text.slice(0, 300)}`);
    }
    return { response, json };
  }

  async create(title = `Integration ${randomUUID()}`): Promise<TopicMap> {
    const { response, json } = await this.request("/api/maps", "POST", { title, category: "Science" });
    assert.ok(response.ok, JSON.stringify(json));
    assert.ok(json.map?.id);
    return json.map;
  }

  async remove(id: string) {
    try {
      const result = await this.request(`/api/maps/${id}`, "DELETE");
      if (!result.response.ok && result.response.status !== 404)
        console.warn(`Cleanup failed for temporary map ${id}: ${result.response.status}`);
    } catch (error) {
      console.warn(`Cleanup failed for temporary map ${id}:`, error);
    }
  }
}

function denied(status: number) {
  assert.ok([401, 403, 404].includes(status), `Expected access denied, received ${status}`);
}

function invalid(status: number) {
  assert.ok([400, 422].includes(status), `Expected validation error, received ${status}`);
}

test("database is reachable and seed discovery contains public maps", async () => {
  const browser = new Browser();
  const health = await browser.request("/api/health");
  assert.equal(health.response.status, 200);
  assert.equal(health.json.ok, true);
  assert.ok(["pglite", "postgres"].includes(health.json.database));
  const discovery = await browser.request("/api/maps?scope=discover");
  assert.equal(discovery.response.status, 200);
  assert.ok(discovery.json.maps.length >= 6);
  assert.ok(discovery.json.maps.every((map: any) => map.isPublic && typeof map.nodeCount === "number"));
});

test("private maps are isolated between browser identities, including listings and remix", async () => {
  const owner = new Browser();
  const stranger = new Browser();
  const map = await owner.create();
  try {
    assert.equal(map.isPublic, false);
    assert.equal(map.isOwner, true);
    assert.equal(map.nodes.length, 1);
    assert.equal(map.nodes[0].parentId, null);
    const own = await owner.request(`/api/maps/${map.id}`);
    assert.equal(own.response.status, 200);
    assert.equal(own.json.map.isOwner, true);
    denied((await stranger.request(`/api/maps/${map.id}`)).response.status);
    denied(
      (await stranger.request(`/api/maps/${map.id}`, "PATCH", { title: "Stolen" })).response.status,
    );
    denied((await stranger.request(`/api/maps/${map.id}`, "DELETE")).response.status);
    denied((await stranger.request(`/api/maps/${map.id}/remix`, "POST")).response.status);
    const mine = await owner.request("/api/maps?scope=mine");
    assert.ok(mine.json.maps.some((item: any) => item.id === map.id));
    const otherMine = await stranger.request("/api/maps?scope=mine");
    assert.ok(!otherMine.json.maps.some((item: any) => item.id === map.id));
    const discovery = await owner.request("/api/maps?scope=discover");
    assert.ok(!discovery.json.maps.some((item: any) => item.id === map.id));
    for (const forbidden of ["ownerId", "ownerHash", "ownerToken", "token", "sessionId"]) {
      assert.equal(forbidden in own.json.map, false, `Sensitive field exposed: ${forbidden}`);
    }
  } finally {
    await owner.remove(map.id);
  }
});

test("branches persist edits, reject foreign parents, and delete descendants atomically", async () => {
  const owner = new Browser();
  const stranger = new Browser();
  const map = await owner.create();
  const second = await owner.create();
  try {
    const parentId = map.nodes[0].id;
    const added = await owner.request(`/api/maps/${map.id}/nodes`, "POST", {
      parentId,
      title: "A branch",
      description: "An observation",
      sourceUrl: "https://en.wikipedia.org/wiki/Science",
      x: 320,
      y: 180,
    });
    assert.ok(added.response.ok, JSON.stringify(added.json));
    const branch = (added.json.map.nodes as TopicMap["nodes"]).find((node) => node.id !== parentId)!;
    assert.ok(branch);
    assert.equal(branch.parentId, parentId);
    const edited = await owner.request(`/api/maps/${map.id}/nodes/${branch.id}`, "PATCH", {
      title: "Edited branch",
      x: 400,
      y: 230,
    });
    assert.ok(edited.response.ok, JSON.stringify(edited.json));
    const persisted = await owner.request(`/api/maps/${map.id}`);
    assert.equal(
      persisted.json.map.nodes.find((node: any) => node.id === branch.id).title,
      "Edited branch",
    );
    assert.equal(persisted.json.map.nodes.find((node: any) => node.id === branch.id).x, 400);
    const nested = await owner.request(`/api/maps/${map.id}/nodes`, "POST", {
      parentId: branch.id,
      title: "Nested branch",
    });
    assert.ok(nested.response.ok, JSON.stringify(nested.json));
    assert.equal(nested.json.map.nodes.length, 3);
    denied(
      (await stranger.request(`/api/maps/${map.id}/nodes/${branch.id}`, "PATCH", { title: "Stolen" }))
        .response.status,
    );
    denied((await stranger.request(`/api/maps/${map.id}/nodes/${branch.id}`, "DELETE")).response.status);
    const foreignParent = await owner.request(`/api/maps/${map.id}/nodes`, "POST", {
      parentId: second.nodes[0].id,
      title: "Foreign parent",
    });
    assert.ok([400, 404, 422].includes(foreignParent.response.status));
    const rootDelete = await owner.request(`/api/maps/${map.id}/nodes/${parentId}`, "DELETE");
    assert.ok([400, 409, 422].includes(rootDelete.response.status));
    const deleted = await owner.request(`/api/maps/${map.id}/nodes/${branch.id}`, "DELETE");
    assert.ok(deleted.response.ok, JSON.stringify(deleted.json));
    assert.equal(deleted.json.map.nodes.length, 1);
    assert.equal(deleted.json.map.nodes[0].id, parentId);
  } finally {
    await owner.remove(map.id);
    await owner.remove(second.id);
  }
});

test("publishing enables read and independent remix without granting write access", async () => {
  const owner = new Browser();
  const visitor = new Browser();
  const map = await owner.create();
  let remixId: string | undefined;
  try {
    const expanded = await owner.request(`/api/maps/${map.id}/nodes`, "POST", {
      parentId: map.nodes[0].id,
      title: "Source branch",
      description: "Preserve this note",
    });
    assert.ok(expanded.response.ok, JSON.stringify(expanded.json));
    const sourceNodes = expanded.json.map.nodes as TopicMap["nodes"];
    const published = await owner.request(`/api/maps/${map.id}`, "PATCH", { isPublic: true });
    assert.ok(published.response.ok, JSON.stringify(published.json));
    const shared = await visitor.request(`/api/maps/${map.id}`);
    assert.equal(shared.response.status, 200);
    assert.equal(shared.json.map.isOwner, false);
    denied(
      (await visitor.request(`/api/maps/${map.id}`, "PATCH", { title: "Overwritten" })).response.status,
    );
    const remix = await visitor.request(`/api/maps/${map.id}/remix`, "POST");
    assert.ok(remix.response.ok, JSON.stringify(remix.json));
    remixId = remix.json.map.id;
    assert.notEqual(remixId, map.id);
    assert.equal(remix.json.map.remixOf, map.id);
    assert.equal(remix.json.map.isPublic, false);
    assert.equal(remix.json.map.isOwner, true);
    const remixNodes = remix.json.map.nodes as TopicMap["nodes"];
    assert.equal(remixNodes.length, sourceNodes.length);
    const remixNodeIds = new Set(remixNodes.map((node) => node.id));
    assert.ok(remixNodes.every((node) => node.parentId === null || remixNodeIds.has(node.parentId)));
    assert.ok(remixNodes.every((node) => !sourceNodes.some((source) => source.id === node.id)));
    assert.equal(
      remixNodes.find((node) => node.title === "Source branch")?.description,
      "Preserve this note",
    );
    denied((await owner.request(`/api/maps/${remixId}`)).response.status);
    assert.ok(
      (await visitor.request(`/api/maps/${remixId}`, "PATCH", { title: "My remix" })).response.ok,
    );
    assert.equal((await owner.request(`/api/maps/${map.id}`)).json.map.title, map.title);
    assert.ok((await owner.request(`/api/maps/${map.id}`, "PATCH", { isPublic: false })).response.ok);
    denied((await visitor.request(`/api/maps/${map.id}`)).response.status);
  } finally {
    if (remixId) await visitor.remove(remixId);
    await owner.remove(map.id);
  }
});

test("validation rejects unsafe sources and cross-origin mutations", async () => {
  const owner = new Browser();
  invalid((await owner.request("/api/maps", "POST", { title: "   " })).response.status);
  invalid((await owner.request("/api/maps", "POST", { title: "x".repeat(10_000) })).response.status);
  invalid(
    (await owner.request("/api/maps", "POST", { title: "Test", category: "Unknown" })).response.status,
  );
  const map = await owner.create();
  try {
    const nodeUrl = `/api/maps/${map.id}/nodes`;
    invalid(
      (
        await owner.request(nodeUrl, "POST", {
          parentId: map.nodes[0].id,
          title: "Unsafe",
          sourceUrl: "javascript:alert(1)",
        })
      ).response.status,
    );
    invalid(
      (
        await owner.request(nodeUrl, "POST", {
          parentId: map.nodes[0].id,
          title: "Unsafe",
          sourceUrl: "file:///etc/passwd",
        })
      ).response.status,
    );
    invalid(
      (
        await owner.request(nodeUrl, "POST", {
          parentId: map.nodes[0].id,
          title: "Wrong type",
          x: "not a number",
        })
      ).response.status,
    );
    const hostile = await owner.request(
      `/api/maps/${map.id}`,
      "PATCH",
      { title: "Cross-origin write" },
      "https://attacker.invalid",
    );
    assert.equal(hostile.response.status, 403);
    assert.equal((await owner.request(`/api/maps/${map.id}`)).json.map.title, map.title);
  } finally {
    await owner.remove(map.id);
  }
});

test("homepage renders the product", async () => {
  const page = await fetch(`${baseUrl}/`, { signal: AbortSignal.timeout(30_000) });
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Rabbit Hole/i);
});

test("owners can delete a map and it is no longer discoverable or readable", async () => {
  const owner = new Browser();
  const visitor = new Browser();
  const map = await owner.create();
  try {
    assert.ok((await owner.request(`/api/maps/${map.id}`, "PATCH", { isPublic: true })).response.ok);
    const deleted = await owner.request(`/api/maps/${map.id}`, "DELETE");
    assert.equal(deleted.response.status, 200);
    assert.equal(deleted.json.ok, true);
    assert.equal((await owner.request(`/api/maps/${map.id}`)).response.status, 404);
    assert.equal((await visitor.request(`/api/maps/${map.id}`)).response.status, 404);
    const discovery = await visitor.request("/api/maps?scope=discover");
    assert.ok(!discovery.json.maps.some((item: any) => item.id === map.id));
  } finally {
    await owner.remove(map.id);
  }
});
