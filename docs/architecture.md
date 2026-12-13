# Architecture and growth plan

## Current system

```mermaid
flowchart LR
  Browser[Browser: discovery and map canvas] --> API[Next.js API routes]
  API --> Identity[Browser ownership and validation]
  Identity --> Maps[Map and branch services]
  Maps --> DB[(PostgreSQL or local PGlite)]
  API --> Wiki[Wikipedia search]
```

The frontend uses shared TypeScript response shapes. API handlers validate incoming data and check ownership before writes. SQL transactions preserve relationships when maps are remixed and branches are removed. Public seed maps give an empty installation useful content without fabricated user counts or activity.

The client receives an `isOwner` flag for rendering controls, but the server decides authorization independently. Private maps are hidden from other browser identities. Source URLs are restricted to HTTP and HTTPS; the app does not fetch arbitrary user-provided source URLs on its server.

Wikipedia is an optional read-only search dependency. A search failure should leave manual map editing available. The core map data belongs to the app's database and remains accessible without an external AI service.

## Where scaling starts

Run a single server per PGlite data directory. For multiple replicas, set `DATABASE_URL` to a shared PostgreSQL database. Move individual maps with JSON export and private restore. A restored copy receives new identifiers, so old links and ownership do not transfer.

The app is a modular monolith. This keeps the initial code understandable while giving the database, API, and interface clear boundaries. There is no evidence yet that separate microservices would improve this product.

Discovery returns up to 60 maps per request using offset pagination. Concurrent edits can move results across pages. The library deduplicates by ID. Each workspace can hold 200 maps and each map can hold 200 nodes. Public and owner listings have separate indexes. Measure substring searches over node notes before introducing a full-text or trigram index. Each server process can use 10 database connections. Budget for all replicas and migrations. No capacity benchmark has been established.

## Consistency and ownership

A read loads the visible map and its nodes from the same SQL snapshot. Writers lock the parent map row before editing branches or enforcing the node limit. A remix holds a shared lock on its source and remaps all node IDs in one insert. Import validates that every topic is reachable from one root, then uses a single transaction. The composite foreign key prevents attaching branches to another map.

On PostgreSQL, create, remix and restore serialize the workspace quota check with an advisory lock. A browser cookie is the credential. Losing it loses edit access. Sharing metadata uses a dedicated public-only query, including when the requesting browser owns the map.

## Present launch boundaries

| Area | Implemented | Missing before an unrestricted public launch |
| --- | --- | --- |
| Ownership | Random 256-bit HTTP-only cookie, hashed database identity, owner checks in transactions | Accounts, recovery, cross-device access, explicit claim flow; cookie expires after one year |
| Resource bounds | 64 KiB writes and 7 MiB imports, map/node caps, bounded suggestions | Distributed write/search throttles and anonymous-abuse controls; resetting a cookie bypasses per-identity quotas |
| Persistence | Transactional branch writes, cascading subtree deletion, indexed owner/public listings | Database-level recovery drills, data retention and restore policies |
| Migrations | Ordered SQL files recorded in `schema_migrations` under a transaction advisory lock | Release-stage migrations and a least-privilege runtime role |
| Public content | Owner-controlled publish/unpublish and independent remix | Reports, moderation queue, abuse removal, audit trail |
| Operations | Health endpoint and server-side error logging | Structured logs, request IDs, metrics/tracing, alerting, load/soak testing |
| Deployment | Standalone container build, PostgreSQL Compose, explicit public origin support | Provisioned host/domain, TLS/proxy verification, cloud credentials and live deployment |

Set `APP_ORIGIN` to the exact HTTPS public origin in production. The fallback host comparison is for local development; the explicit setting also makes cookie security correct behind TLS termination. The API sets `Cache-Control: no-store` on map responses, including ownership-sensitive public-map representations.

## First public beta

1. Add real accounts and an explicit flow for claiming existing browser-owned maps. Include recovery and deletion.
2. Add durable per-user and per-IP rate limits for writes and external search. Avoid process-local limits when running multiple instances.
3. Add report, unpublish, and moderation tools before opening public discovery broadly.
4. Add database backups with a tested restore process, error reporting, request logs, and operational alerts.
5. Put schema migrations in the release pipeline, test against hosted PostgreSQL, and validate the HTTPS deployment's session and origin behavior.
6. Review accessibility, keyboard canvas navigation, mobile interactions, and cross-browser behavior with real users.

## Product experiments worth testing

A visitor finds an intriguing map, explores a few branches, remixes it, and shares the result. Whether people repeat that loop must be measured rather than assumed.

Start with one audience, such as science educators or history enthusiasts. Publish a small collection of carefully sourced maps and invite people to improve one. Useful early measurements include map-open-to-branch-selection rate, completed remixes, maps with sources, and repeat visits. Avoid optimizing raw sign-ups before people finish an exploration.

Potential extensions, after that loop works:

- Accounts, collections, and saved exploration trails.
- Attributed remix history and branch-level citations.
- Collaborative editing with conflict handling.
- Searchable public map pages and good social previews.
- Optional AI-assisted suggestions with visible sources, budget limits, and human review.
- Bulk workspace exports and account-linked restore history.

Image uploads, arbitrary URL scraping, live collaboration, AI generation, billing, and notifications are deliberately separate future features. Each changes cost, privacy, reliability, or moderation requirements and should earn its place through actual usage.
