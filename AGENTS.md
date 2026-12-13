# Working on Rabbit Hole

Rabbit Hole is a source-linked, remixable topic-map application. Preserve working functionality while extending it. Read README.md and CONTRACT.md before changing architecture or API contracts.

## Commands

- `npm ci` installs the locked dependencies.
- `npm run dev` serves the app on http://127.0.0.1:3000.
- `npm run typecheck` checks TypeScript.
- `npm run build` verifies the production bundle.
- `npm test` exercises the API against a running server; consult tests for BASE_URL.

## Product rules

- Topic and source suggestions must be attributable; never present fabricated citations or generated facts as sourced research.
- Ownership currently belongs to a browser session. Do not imply account sync or recovery exists.
- Maps begin private. Only owners can edit or publish; visitors can remix visible maps into private copies.
- Preserve an accessible, responsive UI and explicit loading/error/empty states.
- Never add fake engagement counters, fake users, or unsupported claims about traction.

## Engineering rules

- Use the SQL-backed repository; do not replace persistence with component state or localStorage.
- Keep PostgreSQL and local PGlite behavior compatible. Use parameterized queries, migrations, and indexes.
- Validate inputs, bound resource use, and check ownership on every mutation.
- Never commit `.env`, database files, secrets, build output, or dependencies.
- Test changes to ownership, visibility, branching, and remixing with the API integration suite.
- If using parallel agents, give each a distinct file ownership area and agree API/type contracts before implementation. Integration remains the coordinating agent's responsibility.

## Growth direction

The core loop is discover → explore → remix → publish. Prioritize making that loop useful before adding feeds, billing, or complicated infrastructure. Scalable deployment uses shared PostgreSQL; local PGlite is a development convenience, not a multi-instance hosting strategy.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
