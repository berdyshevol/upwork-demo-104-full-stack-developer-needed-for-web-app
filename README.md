# Feature & Bug Tracker — Full-Stack Demo

## Live demo

https://upwork-demo-104-full-stack-develope.vercel.app

A small **Issue Tracker** built with Next.js (App Router) + TypeScript + Tailwind. It demonstrates the full loop this job needs: a real frontend, a typed REST API, persistent server state, and bug-fix-friendly CRUD — all reviewable on a live URL in minutes.

## What it demonstrates

- **Typed REST API** — `GET/POST/PATCH/DELETE` route handlers back every UI action. No mock data in the UI.
- **CRUD over real state** — create, list, edit, status-toggle, and delete issues. Changes survive a page refresh.
- **Filtering** — narrow the board by status (Open / In Progress / Done) and type (Bug / Feature).
- **Optimistic UI + server validation** — status toggles and deletes apply instantly and roll back if the server rejects them; empty titles are rejected both client- and server-side.
- **Empty + error states** — the board shows a helpful empty state; the create form surfaces validation errors inline.

### Routes

| Route | Purpose |
| --- | --- |
| `/` | Issue board: filterable list + "New Issue" dialog, inline status + delete |
| `/issues/[id]` | Detail view with an edit form |
| `/api/issues` | `GET` (with `?status=` / `?type=` filters), `POST` |
| `/api/issues/[id]` | `GET`, `PATCH`, `DELETE` |

## Data model

```ts
interface Issue {
  id: string;
  title: string;
  body: string | null;
  type: "bug" | "feature";
  status: "open" | "in_progress" | "done";
  createdAt: string; // ISO timestamp
}
```

## Persistence note

State lives in an in-memory store seeded with sample issues (`lib/store.ts`), backed on `globalThis` so it survives dev HMR and is shared across all route handlers in a running instance. This keeps the demo **Vercel-compatible** — no native dependencies and no writable filesystem required — while still giving real, refresh-surviving persistence per running server instance. (For a production deployment you'd swap `lib/store.ts` for Prisma + a hosted database; the API surface stays identical.)

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Build a production bundle:

```bash
pnpm build
pnpm start
```

## Tests

Behavioral Playwright tests cover every acceptance criterion (create + persist, status toggle + persist, filtering, API shape, delete, and an empty-title edge case).

```bash
pnpm exec playwright install chromium   # once
pnpm test
```

## Tech stack

- Next.js (App Router, latest) + TypeScript
- Tailwind CSS
- In-memory data store (Vercel-compatible; Prisma/SQLite-ready)
- Playwright for acceptance tests
- Deployed on Vercel

## Deploy URL

_Deployment URL: (to be filled in after `vercel deploy`)_
