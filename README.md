# PlacementBridge

Independent academic prototype for trustworthy placement communication. It is not endorsed by LPU or connected to institutional records. Use synthetic data only. This is not pilot- or production-ready.

## Local setup

Requires Node.js, pnpm, Docker Compose and PostgreSQL. The committed Compose file binds a development database to localhost only. Never point demo seeding at a real database.

1. `pnpm install`
2. Copy `.env.example` to `.env`. Set a random `AUTH_SECRET` and a local `DEMO_PASSWORD` of at least 12 characters. Use `APP_MODE=development`.
3. `docker compose up -d`
4. `pnpm exec prisma migrate deploy`
5. `pnpm exec prisma generate` and `pnpm db:seed`.
6. `pnpm dev` and open http://localhost:3000.
7. `pnpm typecheck`, `pnpm test`, and `pnpm build`.

After pulling a Prisma schema change, stop the running development server, run `pnpm exec prisma migrate deploy` against your local database, then run `pnpm dev`. The dev command regenerates Prisma Client before starting Next.js. A server already running can retain the previous client in memory.

Synthetic accounts use the configured demo password: `student@example.test`, `officer@example.test`, `approver@example.test`, `reviewer@example.test`, and `admin@example.test`. The seed does not overwrite existing accounts or passwords. The demo provider refuses sign-in when `NODE_ENV=production` or `APP_MODE` is not `development`; therefore use the development server for this local demonstration. For hosted sign-in, follow the [Supabase and Google setup](docs/architecture/google-auth.md). Demo accounts are not real university identities.

Set `ENABLE_LOCAL_DEMO_SIGN_IN=true` to enable the synthetic account picker on a loopback-bound development server. Keep it disabled on any shared host. The sidebar links to the live bulletin, review queue, drafting, corrections, and role-specific views.

To exercise the announcement workflow, sign in as the officer and create and submit a synthetic draft. Sign out and sign in as the approver to approve and publish. Sign in as the student to see the notice and its source. An officer can draft a correction from a published notice. The correction requires its own approval and publication, which preserves the original and flags it as superseded in the student feed.

With a separate development server running at the local `AUTH_URL` and a disposable seeded database configured, run `pnpm test:smoke` to exercise these steps through the app's HTTP forms. The test creates synthetic notices and leaves their audit history intact. Use a separate database from the interactive demo. The run here used PGlite with its PostgreSQL socket bridge because native PostgreSQL and Docker were unavailable. Browser rendering and a native PostgreSQL run are still pending.

For a reproducible demo, record the commit, database type, and results of the draft → approval → publication → correction flow. Confirm that the student view preserves the original notice and marks it superseded after the correction is published. Label HTTP smoke results separately from browser and hosted sign-in results. No confidential submissions or uploads are implemented. Per-student correction notifications and audience targeting belong to a later iteration.

Read [implementation plan](docs/IMPLEMENTATION_PLAN.md), [status](docs/IMPLEMENTATION_STATUS.md), [permissions](docs/architecture/permissions.md), and [threat model](docs/architecture/threat-model.md) before further development. Never use the local credentials for a pilot. No database reset command is part of the setup. When finished with the local demo, stop the development server with Ctrl+C and run `docker compose stop` to stop the database without deleting its stored data.

Use the workspace toolbar to collapse the sidebar on desktop or open the navigation drawer on a narrow screen. In **My profile**, save a display name and choose the page to open after signing in. Registered names, sign-in emails, and role assignments remain managed account details. Use the search box to find notices by title, summary, or source reference.
