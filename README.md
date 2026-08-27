# sofi-split

Interactive demo of SoFi Split: track shared expenses, collect from SoFi members and external contacts, accept future splits with Auto-Pay, and route received funds to Grow.

**Live:** https://sofi-split.vercel.app  
**Repo:** https://github.com/AdesolaOdubiyi/sofi-split

## Stack

| Layer | Tech |
| --- | --- |
| App | Next.js 16 (App Router), React 19, Tailwind 4 |
| API | Route handlers under `app/api/` |
| Data | Prisma + SQLite |
| Validation | Zod |
| Tests | Vitest |

## Run Locally

```bash
npm install
```

Create `.env` in the project root:

```env
DATABASE_URL="file:./dev.db"
```

```bash
npm run db:migrate
npm run dev
```

Open http://localhost:3000 and go to **Split** (or `/split`).

First API call creates the database and seeds demo personas if the `User` table is empty.

```bash
npm test
npm run typecheck
```

## Demo Personas

Switch persona from the control in the top-right of the app.

| Persona | Role |
| --- | --- |
| Alex | SoFi host — creates splits, receives reimbursement, uses Grow |
| Jordan | SoFi member — accepts and pays from Checking |
| Maya | Not on SoFi — pays via external bank/card link |

## Demo Flows

| Flow | Path | Summary |
| --- | --- | --- |
| Immediate split | `/split/create` | Split a Checking purchase (Cava dinner) among Alex, Jordan, and Maya |
| Future split | `/split/create-future` | Schedule an Airbnb split with a due date and Auto-Pay |
| Accept & pay | `/split/[id]/accept` | Jordan accepts and pays their share |
| External pay | `/split/external-pay/[token]` | Maya pays without a SoFi account |
| Grow | `/split/[id]/grow` | Alex routes received funds to Invest, Savings, etc. |
| Tracker | `/split` | Owed to you / You owe / Scheduled / Settled |

Use **Start over** on the tracker to wipe splits and reset personas.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes (local) | SQLite path, e.g. `file:./dev.db` |
| `VERCEL` | Set by Vercel | Switches SQLite to `/tmp/sofi-split.db` |

On Vercel, `vercel.json` sets `DATABASE_URL=file:/tmp/sofi-split.db`. Schema and personas are applied on first request. Split data lives in `/tmp` and may reset when a serverless instance recycles.

## Project Layout

```
app/split/          Product UI (tracker, create, detail, accept, grow, external pay)
app/api/            REST handlers (splits, tracker, demo, external-pay)
services/           Domain logic (create, accept, pay, cancel, grow, …)
domain/split/       Types and allocation math
repositories/       Prisma + in-memory persistence
infrastructure/     Auth personas, payments/notifications mocks, DB bootstrap
prisma/             Schema, migrations, seed script
test/               Vitest suites
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm test` | Run tests |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Wipe splits and re-seed personas |
| `npm run db:reset` | Migrate reset + seed |
