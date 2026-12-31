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
4. Set the environment variable `DATABASE_URL` to the **internal** production connection string (the one only reachable from inside Dokploy's network) under the app's Environment settings. It is injected at container runtime and read at startup to run migrations before the server starts.
5. Deploy. Dokploy builds the image from the `Dockerfile`; the entrypoint applies migrations, then runs `node server.js` (the Next.js standalone server).

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma 8 Documentation](https://www.prisma.io/docs)
- [Dokploy Documentation](https://docs.dokploy.com)
