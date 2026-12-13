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

Local PGlite is intended for a single app process and local exploration. Use a managed PostgreSQL service or the included PostgreSQL container before running multiple app replicas. PostgreSQL-compatible SQL makes the move straightforward, but existing local data still needs an explicit export/import process.

The app is a modular monolith. This keeps the initial code understandable while giving the database, API, and interface clear boundaries. There is no evidence yet that separate microservices would improve this product.

Current discovery responses are capped at 60 maps, maps at 200 nodes, and each browser identity at 200 maps. PostgreSQL pools allow 10 connections per process: the connection budget grows with replica count. Wildcard `ILIKE` search will scan as the corpus grows; add full-text or trigram indexes based on measured queries. Add cursor pagination before the discovery cap becomes a product constraint. No concurrency benchmark or user-capacity claim has been established.

## Present launch boundaries

| Area | Implemented | Missing before an unrestricted public launch |
| --- | --- | --- |
| Ownership | Random 256-bit HTTP-only cookie, hashed database identity, owner checks in transactions | Accounts, recovery, cross-device access, explicit claim flow; cookie expires after one year |
| Resource bounds | 64 KiB JSON body limit, map/node caps, bounded suggestions | Distributed write/search throttles and anonymous-abuse controls; resetting a cookie bypasses per-identity quotas |
| Persistence | Transactional branch writes, cascading subtree deletion, indexed owner/public listings | Tested backups/restores, data retention policy, production PostgreSQL integration evidence |
| Migrations | Idempotent startup schema creation and advisory lock | Ordered versioned migration runner, release-stage migrations, runtime least-privilege role |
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

The initial loop is: find an intriguing map, explore a few branches, remix it, and share the result. Whether people repeat that loop must be measured rather than assumed.

Start with one audience, such as science educators or history enthusiasts. Publish a small collection of carefully sourced maps and invite people to improve one. Useful early measurements include map-open-to-branch-selection rate, completed remixes, maps with sources, and repeat visits. Avoid optimizing raw sign-ups before people finish an exploration.

Potential extensions, after that loop works:

- Accounts, collections, and saved exploration trails.
- Attributed remix history and branch-level citations.
- Collaborative editing with conflict handling.
- Searchable public map pages and good social previews.
- Optional AI-assisted suggestions with visible sources, budget limits, and human review.
- Import/export so users retain their work.

Image uploads, arbitrary URL scraping, live collaboration, AI generation, billing, and notifications are deliberately separate future features. Each changes cost, privacy, reliability, or moderation requirements and should earn its place through actual usage.
