# Rabbit Hole API

The Next.js handlers under `src/app/api` use JSON. The first successful write sets a random HttpOnly workspace cookie. Keep that cookie on subsequent requests. The server stores a hash of the identity. Requests without it can read only public maps. Send `Content-Type: application/json` when supplying a body. Use the same origin as the app for browser writes.

| Method | Path | Request and result |
|---|---|---|
| GET | `/api/maps` | Optional `scope=discover\|mine`, `q`, `category`, `offset`, `limit`. Returns `{maps, hasMore}` with node counts and up to four branch titles per summary. |
| POST | `/api/maps` | Supply `title` and optional `description` and `category`. Creates a private map with one root. |
| GET | `/api/maps/:id` | Returns the visible map including its node tree, coordinates and sources. |
| PATCH | `/api/maps/:id` | Update one or more of `title`, `description`, `category`, `isPublic`. |
| DELETE | `/api/maps/:id` | Removes the map and nodes. Returns `{ok:true}`. Independent copies survive. |
| POST | `/api/maps/:id/remix` | Copies a visible map to the caller’s private workspace with new IDs. |
| POST | `/api/maps/:id/nodes` | Supply `parentId`, `title` and optional `description`, `sourceUrl`, `x`, `y`. Omit coordinates for automatic placement. |
| PATCH | `/api/maps/:id/nodes/:nodeId` | Update title, notes, source or position. Send `sourceUrl:null` to remove the link. |
| DELETE | `/api/maps/:id/nodes/:nodeId` | Delete a branch and descendants. The root cannot be deleted independently. |
| POST | `/api/import` | Supply a version 1 JSON export. Restores a new private copy in one transaction. |
| GET | `/api/suggestions?q=topic` | Returns up to six Wikipedia results in `{suggestions}`. Query length must be 2–120. |
| GET | `/api/health` | Returns `ok` and `database` after a successful database query. |

Map reads, imports and mutations return `{map}` unless otherwise indicated. See [response types](src/lib/types.ts), [input validation](src/lib/validation.ts) and [backup validation](src/features/import/schema.ts). Creation succeeds with HTTP 201.

## Invariants

- Search matches literal text in map and node titles or notes. Pages default to 60 items and accept a limit of 1–60. Requests sort by most recent edit, then ID. Concurrent edits can move offset boundaries.
- Each workspace can hold 200 maps, each map up to 200 topics. Standard writes accept 64 KiB. Restores accept up to 7 MiB to accommodate escaped Unicode and long notes.
- An export contains `version`, `title`, `description`, `category` and `nodes`. Each node has `id`, `parentId`, `title`, `description`, `sourceUrl`, `x` and `y`. Exactly one root has a null parent. All other nodes must be reachable from that root.
- Errors contain `{error}`. Malformed input returns 400, oversized input 413 and unsupported media 415. Unknown or inaccessible private maps return 404. Non-owner writes to public maps return 403. Workspace quotas return 429. Wikipedia outages return 503 without blocking manual editing.
