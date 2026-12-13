# Rabbit Hole

An exploration map for curious people. Start with a topic, follow a branch, attach a source, and make a map someone else can explore and remix.

Rabbit Hole uses Next.js, React, TypeScript and PostgreSQL. Use embedded PGlite for local development or connect the same server to a PostgreSQL instance.

## Run locally

Open the folder containing `package.json` in VS Code. Use Node.js 24 and run the following in the integrated terminal. On Windows you can use `npm.cmd` if PowerShell blocks `npm.ps1`.

```sh
npm ci
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). No API key, Docker installation, or hosted database is needed to try the app. The first database request creates the schema and six public example maps.

After installation, F5 starts **Debug Rabbit Hole**. The **Tasks: Run Task** menu includes development, coverage and verification commands. Use either F5 or `npm run dev` to start one server.

Without `DATABASE_URL`, the app uses PGlite, an embedded PostgreSQL database persisted under `.data/rabbit-hole`. Keep that directory to preserve your local maps. Do not commit it. Use only one app process against this directory.

## What you can do

- Explore public maps and filter discovery by topic category or search.
- Create a private map with a root topic, then add, edit, and remove branches.
- Navigate the interactive canvas and inspect notes and source links.
- Search Wikipedia for source-backed branch suggestions. These are search results, not AI-generated research or verified conclusions.
- Publish a map, copy its URL, and remix a visible map into an independent private copy.
- Press `/` to search discovery, or use the magnifying glass in the map toolbar to find a topic. Use left and right to move between a parent and its children, up and down for siblings, and Home for the root.
- Choose **Export map** for a versioned JSON backup or a source-linked Markdown outline. In **My maps**, choose **Import JSON** to restore a private copy.

An HttpOnly cookie grants access to maps created in this browser. It expires after one year. There is no account recovery or cross-device sign-in. Export valuable maps before clearing cookies. Restoring a backup creates new links and IDs.

Publishing makes a map readable to anyone who can reach this server and allows them to remix it. A localhost link only works on the computer running the app. Public internet sharing requires deployment. Unpublishing hides the original; it does not delete copies someone already remixed.

## Verify changes

```sh
npm run format:check
npm run coverage
npm run verify
```

`verify` checks TypeScript, builds the standalone server and runs unit, database, API and metadata tests on a free loopback port. It defaults to disposable in-memory PGlite. To exercise the pooled driver, set `TEST_DATABASE_URL` to a **dedicated empty test database**. The runner deliberately ignores your development `DATABASE_URL`.

For end-to-end checks, run `npx playwright install chromium` once, then `npm run verify:browser`. Alternatively, set `BROWSER_CHANNEL=chrome` to use installed Chrome. In PowerShell, set `$env:BROWSER_CHANNEL = 'chrome'` before running the command. The browser suite checks discovery, keyboard and mobile navigation, publication, independent remixes and JSON restore. `npm test` and `npm run test:browser` target an already running server at `BASE_URL` and create temporary maps.

The coverage command measures nine directly imported logic modules. It excludes the Next server bundle and React rendering. CI applies the same gates and runs the standalone server against disposable PostgreSQL 17.

## Use PostgreSQL

Copy `.env.example` to `.env.local` and set:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
```

Use your provider's TLS connection string for a hosted database. The server applies pending SQL migrations in filename order and seeds example maps on first use. The PostgreSQL initialization path uses an advisory lock to coordinate multiple app instances. Changing the connection does **not** migrate existing PGlite data automatically.

The database account currently needs schema-creation permission at startup. Before a larger deployment, move migrations into a dedicated release step and give the runtime account narrower permissions.

## Deploy with Docker and PostgreSQL

The included Compose configuration runs the app and PostgreSQL with a persistent database volume. Set a strong URL-safe database password before starting it. For PowerShell:

```powershell
$env:POSTGRES_PASSWORD = 'replace-with-a-long-random-url-safe-password'
docker compose up --build -d
```

For a POSIX shell:

```sh
export POSTGRES_PASSWORD='replace-with-a-long-random-url-safe-password'
docker compose up --build -d
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Compose keeps the database port private and binds the app to localhost. For internet deployment, set `APP_ORIGIN=https://your-domain.example`, terminate HTTPS at a reverse proxy, and verify cookie behavior and mutations through that proxy. The explicit origin enforces scheme and host together and marks the ownership cookie Secure even when TLS terminates upstream. Keep database credentials and backups outside the repository.

The container builds Next.js's standalone server, runs as a non-root user, and copies SQL migrations into the runtime image. Docker is an available deployment path; it is not a provisioned cloud account or live service.

## Project layout

```text
src/app/            Pages and API route handlers
src/components/     Shared interface components
src/features/       Discovery, editor and import workflows
src/styles/         Ordered global styles
src/lib/            Shared types, validation, identity, database and map services
migrations/         PostgreSQL schema
tests/              Unit, database and HTTP integration tests
e2e/                Playwright browser workflows
scripts/            Standalone startup and isolated verification
docs/               Architecture and product roadmap
.github/workflows/  Continuous integration
```

See [the architecture and growth plan](docs/architecture.md) for the system boundaries and practical next steps. See [the API contract](CONTRACT.md) for request and response shapes.

## Repository

The configured GitHub destination is [DavidMond9/Rabbit-Hole](https://github.com/DavidMond9/Rabbit-Hole).

Use focused branches and pull requests for changes to the ownership model, schema, or public API. Keep `.env.local`, database files, and credentials out of Git. Hosting remains separate from source control.
