# EezzyCorp CMS — Expense Management

A Next.js (App Router) company management system, currently covering a fully functional **Expense Management** module (dashboard, add/list expenses, approvals workflow, dynamic category taxonomy) with BDT (৳) currency formatting, backed by PostgreSQL via Prisma 8.

## Database

This project uses [Prisma 8](https://www.prisma.io/docs) (contract-first ORM) against PostgreSQL. Key files:

- `prisma.config.ts` — project config (contract path, DB connection from `DATABASE_URL`).
- `src/prisma/contract.prisma` — the data contract (schema source).
- `src/prisma/db.ts` — the runtime entry point, e.g. `import { db } from '@/prisma/db'`.
- `migrations/app/` — committed migration history, applied with `npx prisma db migrate`.

There are two databases:

| Environment | Reachable from | Where the URL lives |
| --- | --- | --- |
| Development (external) | Your machine / CI | `.env` and `.env.local` (gitignored, not committed) |
| Production (internal) | Only inside the Dokploy/Docker network | Set as `DATABASE_URL` in Dokploy's environment variable settings — **never commit it** |

### Local setup

```bash
cp .env.example .env.local   # then fill in DATABASE_URL with the dev (external) connection string
npm install
npx prisma db migrate        # applies committed migrations to your DATABASE_URL
npm run dev
```

### Day-to-day commands

| Task | Command |
| --- | --- |
| Edit the schema, then regenerate types | edit `src/prisma/contract.prisma`, then `npm run contract:emit` |
| Plan a migration from a contract change | `npx prisma migration plan --name <slug>` |
| Apply pending migrations | `npx prisma db migrate` |
| Check the DB matches the contract (drift check) | `npx prisma db verify` |
| Browse/edit data in a UI | `npx prisma studio` |

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Authentication

There's a single admin account, checked directly against environment variables — no user table, no signup. Set in `.env.local` (dev) or as Dokploy environment variables (production):

| Variable | Purpose |
| --- | --- |
| `ADMIN_EMAIL` | The one admin login email |
| `ADMIN_PASSWORD` | The one admin login password (plain text in the env var — keep it out of version control, same as the DB URL) |
| `SESSION_SECRET` | Random string (`openssl rand -hex 32`) used to sign the login session cookie. Changing it logs everyone out. |

Every route except `/login` is protected by `src/proxy.ts`, which checks a signed, httpOnly session cookie (`src/lib/session.ts`) set by the `loginAction` Server Action (`src/app/actions/auth.ts`) on successful sign-in.

### Employee accounts (second role)

Besides the single env-based admin, there's a DB-backed **Employee** role:

- Only an admin can create/edit/delete employee accounts, from **Employees** in the sidebar (`/employees`). Passwords are hashed with scrypt (`src/lib/password.ts`) and stored in the `Employee` table — never in plain text.
- An employee logs in with their own email/password at `/login` (the same form as admin — `loginAction` checks the admin env vars first, then falls back to the `Employee` table).
- `src/proxy.ts` restricts an employee session to `/expenses/add` only; any other URL redirects there. The sidebar also only shows "Add Expense" for that role.
- An expense an employee submits is linked to their `Employee` row (`Expense.employeeId`) and shows up for the admin on the **Approvals** page exactly like any other expense — there's no separate employee-only expense list.
- `submittedBy` and `employeeId` on a new expense are always derived from the server-side session, not from the request body, so an employee can't submit on behalf of someone else.

## Docker

Build and run the production image locally:

```bash
docker build -t cms-frontend .
docker run --rm -p 3000:3000 -e DATABASE_URL="postgresql://..." cms-frontend
```

Or with Docker Compose (reads `DATABASE_URL` from your shell/.env):

```bash
docker compose up --build
```

The container's entrypoint (`docker-entrypoint.sh`) runs `prisma db migrate --no-advance-ref` against `DATABASE_URL` before starting the server, so pending migrations are applied automatically on every deploy. The app listens on port `3000` (configurable via `PORT`) and uses Next.js's `output: "standalone"` build for a minimal production image, with the full `node_modules` (not just the trace-pruned subset) so the Prisma CLI is available at startup.

## Deploying with Dokploy

1. In Dokploy, create a new **Application** (or **Compose**) resource pointing at this Git repository.
2. Build type: **Dockerfile** (the repo includes a `Dockerfile` at the root), or **Docker Compose** using the included `docker-compose.yml`.
3. Set the exposed container port to `3000`.
4. Set these environment variables under the app's Environment settings (injected at container runtime):
   - `DATABASE_URL` — the **internal** production connection string (the one only reachable from inside Dokploy's network). Read at startup to run migrations before the server starts.
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` — the production admin login.
   - `SESSION_SECRET` — a random string, different from any value used elsewhere. Keep it stable across deploys.
5. Deploy. Dokploy builds the image from the `Dockerfile`; the entrypoint applies migrations, then runs `node server.js` (the Next.js standalone server).

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma 8 Documentation](https://www.prisma.io/docs)
- [Dokploy Documentation](https://docs.dokploy.com)
