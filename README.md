# EezzyCorp CMS — Expense Management

A Next.js (App Router) company management system, currently covering a fully functional **Expense Management** module (dashboard, add/list expenses, approvals workflow, dynamic category taxonomy) with BDT (৳) currency formatting.

## Getting Started (local development)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Docker

Build and run the production image locally:

```bash
docker build -t cms-frontend .
docker run --rm -p 3000:3000 cms-frontend
```

Or with Docker Compose:

```bash
docker compose up --build
```

The app listens on port `3000` inside the container (configurable via the `PORT` env var) and uses Next.js's `output: "standalone"` build for a minimal production image.

## Deploying with Dokploy

1. In Dokploy, create a new **Application** (or **Compose**) resource pointing at this Git repository.
2. Build type: **Dockerfile** (the repo includes a `Dockerfile` at the root), or **Docker Compose** using the included `docker-compose.yml`.
3. Set the exposed container port to `3000`.
4. No required environment variables at the moment — add any as needed (e.g. API keys) under the app's Environment settings; they are injected at container runtime.
5. Deploy. Dokploy will build the image from the `Dockerfile` and run `node server.js` (the Next.js standalone server).

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Dokploy Documentation](https://docs.dokploy.com)
