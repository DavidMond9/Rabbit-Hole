# Rabbit Hole

An exploration map for curious people. Start with a topic, follow a branch, attach a source, and make a map someone else can explore and remix.

This repository contains a working full-stack foundation: a Next.js interface, a real database, ownership checks, public/private maps, and integration tests. It is a starting point for a product, not a claim of a production launch or proven audience demand.

## Run locally

Install Node.js 24 LTS, then run these commands from the project directory:

```sh
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). No API key, Docker installation, or hosted database is needed to try the app. The first database request creates the schema and six public example maps.

Without `DATABASE_URL`, the app uses PGlite, an embedded PostgreSQL database persisted under `.data/rabbit-hole`. Keep that directory to preserve your local maps. Do not commit it. Use only one app process against this directory.

## What you can do

- Explore public maps and filter discovery by topic category or search.
- Create a private map with a root topic, then add, edit, and remove branches.
- Navigate the interactive canvas and inspect notes and source links.
- Search Wikipedia for source-backed branch suggestions. These are search results, not AI-generated research or verified conclusions.
- Publish a map, copy its URL, and remix a visible map into an independent private copy.

Ownership is tied to an HTTP-only browser cookie. “My maps” refers to this browser identity, not an account. A different browser cannot edit your private maps, and clearing the cookie loses access. This first version does not include account recovery, export, or cross-device sign-in. Preserve this browser's data while using the initial version; a database backup alone does not restore the browser's ownership cookie.

Publishing makes a map readable to anyone who can reach this server and allows them to remix it. A localhost link only works on the computer running the app. Public internet sharing requires deployment. Unpublishing hides the original; it does not delete copies someone already remixed.

## Check the implementation

```sh
npm run typecheck
npm run build
```

With the app running in another terminal:

```sh
npm test
```

The API integration suite creates temporary maps and cleans them up. It checks database health, private-map isolation, unauthorized changes, branch persistence and deletion, publication and remix ownership, URL validation, and cross-origin mutation rejection. It does not depend on Wikipedia being online. To test another server, set `BASE_URL`; do not point the suite at a production instance with important data.

GitHub Actions runs these checks against the standalone server and a disposable PostgreSQL 17 service on pushes and pull requests. Local tests exercise PGlite by default. The CI database password in the workflow is exclusively for that short-lived test service. A workflow file does not mean a hosted run has already passed.

## Use PostgreSQL

Copy `.env.example` to `.env.local` and set:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
```

Use your provider's TLS connection string for a hosted database. The server applies the initial SQL migration and seeds example maps on first use. The PostgreSQL initialization path uses an advisory lock to coordinate multiple app instances. Changing the connection does **not** migrate existing PGlite data automatically.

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
src/components/     Interactive interface components
src/lib/            Shared types, validation, identity, database and map services
migrations/         PostgreSQL schema
tests/              HTTP integration tests
docs/               Architecture and product roadmap
.github/workflows/  Continuous integration
```

See [the architecture and growth plan](docs/architecture.md) for the system boundaries and practical next steps. See [the API contract](CONTRACT.md) for request and response shapes.

## Repository

The project repository is [DavidMond9/Rabbit-Hole](https://github.com/DavidMond9/Rabbit-Hole).

Use focused branches and pull requests for changes to the ownership model, schema, or public API. Keep `.env.local`, database files, and credentials out of Git. Hosting remains separate from source control.
