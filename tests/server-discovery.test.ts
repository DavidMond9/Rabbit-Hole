import assert from 'node:assert/strict';
import test from 'node:test';
import type { MapSummary } from '../src/lib/types';

const base = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
const list = (query: string) => fetch(new URL('/api/maps?' + query, base));

test('public map pages use a stable tie-breaker and explicit end signal', async () => {
  // Seed timestamps tie. Use one category and no other tests' categories.
  const page = async (offset: number): Promise<{ maps: MapSummary[]; hasMore: boolean }> =>
    (await list('category=Nature&limit=1&offset=' + offset)).json();
  const first = await page(0);
  const second = await page(1);
  assert.equal(first.hasMore, true);
  assert.equal(first.maps.length, 1);
  assert.notEqual(first.maps[0].id, second.maps[0].id);
  assert.deepEqual(await page(2147483647), { maps: [], hasMore: false });
  assert.deepEqual(await (await list('scope=mine')).json(), { maps: [], hasMore: false });
});

test('invalid pagination cannot silently expand a page', async () => {
  for (const q of ['limit=0','limit=61','limit=2.3','offset=-1','offset=1e2','offset=2147483648']) {
    assert.equal((await list(q)).status, 400, q);
  }
});

test('gallery previews include real branches and omit root and identity fields', async () => {
  const page = await (await list('q=An%20ocean%20we%20barely%20know')).json();
  const map = page.maps.find((m: MapSummary) => m.id === 'deep-ocean');
  assert.equal(map.previewTitles.length, 4);
  assert.ok(map.previewTitles.includes('Living light'));
  assert.ok(!map.previewTitles.includes('The deep ocean'));
  assert.equal(map.owner_hash, undefined);
  assert.equal(map.nodes, undefined);
});
