# Albayaan AI College

An AI-powered online college platform for Somali students with a complete local payment system supporting EVC Plus, Zaad, Sahal, and Premier Bank (Mastercard).

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/albayaan run dev` — run the frontend (port auto-assigned)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter routing, Framer Motion, shadcn/ui, Sonner toasts, React Hook Form + Zod, TanStack Query
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/src/generated/` — generated React Query hooks + Zod schemas (do not edit)
- `lib/db/src/schema/` — Drizzle ORM schema: plans, students, transactions, subscriptions
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/albayaan/src/pages/` — React page components
- `artifacts/albayaan/src/pages/admin/` — Admin panel pages

## Architecture decisions

- Contract-first API design: OpenAPI spec drives codegen for both client hooks and server Zod schemas
- Student sessions tracked in localStorage (no auth required for the MVP — just a student ID)
- Payment verification is synchronous (verify endpoint immediately completes the transaction); a polling loop on the pending page gives real-time UX
- Premium activation happens atomically in the verify endpoint: update student, insert subscription record
- Plans seeded directly into the DB via `executeSql`; no admin UI for plan management (by design)

## Product

- **Home** (`/`) — Landing page with hero, stats, payment method showcase, feature grid
- **Plans** (`/plans`) — Monthly/yearly billing toggle, 3 plans (Basic $9.99, Student $24.99, Premium $49.99)
- **Payment** (`/pay/:planId`) — 2-step flow: student info → payment method selection (EVC Plus, Zaad, Sahal, Premier Bank)
- **Pending** (`/payment/pending/:id`) — 15-minute countdown, 5s auto-poll, manual reference code verify
- **Success** (`/payment/success/:id`) — Animated confirmation, receipt download, invoice link
- **Failed** (`/payment/failed/:id`) — Error details, retry flow
- **Transactions** (`/transactions`) — Student payment history with status filtering
- **Invoice** (`/invoice/:id`) — Printable invoice document
- **Admin Dashboard** (`/admin`) — Revenue stats, recent transactions, quick actions
- **Admin Payments** (`/admin/payments`) — Full payments table with approve/reject/refund actions, pagination, filtering
- **Admin Students** (`/admin/students`) — Student registry with premium status tracking

## User preferences

- Deep navy + gold color palette for the college brand
- Somali payment methods are first-class citizens (EVC Plus, Zaad, Sahal, Premier Bank)
- All prices in USD; currency stored per transaction

## Gotchas

- The API server must be running for the frontend to load plans/payments data
- `pnpm --filter @workspace/db run push` must be run after schema changes before the server will start
- Do NOT run `pnpm dev` at the workspace root — use the workflow runner or `--filter` commands

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Generated hooks live in `lib/api-client-react/src/generated/api.ts` — run codegen to regenerate after spec changes
