# Bunk24 Gallery

Monorepo for the Bunk24 art gallery platform:

- `apps/web`: Next.js storefront and admin UI
- `apps/api`: NestJS API backed by MySQL and Prisma
- `packages/shared-types`: shared TypeScript contracts

## Requirements

- Node.js 22 or newer
- npm 10 or newer
- MySQL database server and an account permitted to create a database

## Local setup

Install workspace dependencies from the repository root:

```powershell
npm install
Copy-Item apps/api/.env.example apps/api/.env
```

Set `DATABASE_URL` in `apps/api/.env` to the MySQL server credentials and desired database name. The database does not need to exist yet. Then run:

```powershell
npm run db:create --workspace=apps/api
npm run db:push --workspace=apps/api
npm run db:generate --workspace=apps/api
npm run db:seed --workspace=apps/api
```

For a local MySQL 8 server on Windows, run `npm run db:setup:local --workspace=apps/api`. It securely prompts for the MySQL administrator password, creates `bunk24_db` and a separate least-scope `bunk24_app` account, writes generated application/admin secrets to the ignored `apps/api/.env`, applies the Prisma schema, and seeds the gallery. The seed output does not reveal the generated admin password; retrieve it from `apps/api/.env` for local admin login.

The database creation script reads `DATABASE_URL` from `apps/api/.env` or the process environment, connects to the server without selecting a database, and creates the named database using `utf8mb4`. Re-running it is safe. The MySQL account must have `CREATE DATABASE` privileges.

The seed script creates the initial gallery records and administrator account. Set a unique `ADMIN_PASSWORD` in `apps/api/.env` before seeding; do not use example credentials outside local development.

Start the API and frontend from the root:

```powershell
npm run dev
```

The API listens on port 4000 and the frontend on port 3000 by default. Configure `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` for the frontend as needed.

## Checks and builds

```powershell
npm run type-check
npm run lint
npm run build
```

For API tests:

```powershell
npm run test --workspace=apps/api
npm run test:e2e --workspace=apps/api
```

## Checkout and integrations

`CHECKOUT_MODE` defaults to `simulated`; this mode creates held orders and does not charge a payment method. Configure Stripe and explicitly select a live mode only after reviewing the checkout implementation and production credentials. Printify credentials are optional and used by the API's catalog sync.

## Deployment

The web and API are separate Node.js applications and should be deployed as separate GoDaddy Node.js hosting instances. Point both instances at this repository's monorepo root so npm can resolve the shared workspace dependencies. Use Node.js 22 or newer.

| Instance | Build command | Startup command | Required settings |
| --- | --- | --- | --- |
| Web | `npm install && npm run build --workspace=apps/web` | `npm run start --workspace=apps/web` | `NODE_ENV=production`, `NEXT_PUBLIC_SITE_URL=https://bunk24.com`, `NEXT_PUBLIC_API_URL=https://<api-host>/api/v1`, `NEXT_PUBLIC_CHECKOUT_MODE=simulated` |
| API | `npm install && npm run build --workspace=apps/api` | `npm run start --workspace=apps/api` | `NODE_ENV=production`, `PORT` (provided by host), `DATABASE_URL`, a strong `JWT_SECRET`, `FRONTEND_URL=https://bunk24.com`, `CHECKOUT_MODE=simulated` |

Set the API's `PORT` to the hosting provider's assigned port if it is not injected automatically. Apply database schema changes before starting the API. Production migrations must be committed under `apps/api/prisma/migrations` and applied with `npm run db:migrate:deploy --workspace=apps/api`; do not use `db:push` as a production migration strategy. Configure the API CORS allowlist for the exact storefront domain if the domain changes. Keep Stripe and Printify secrets only in the API instance settings. The sitemap reads the public API at request time, so set the deployed API URL correctly in the web instance before building.

The current web ESLint baseline still has existing `any` and unescaped-apostrophe errors. `npm run lint --workspace=apps/web` reports them separately; production builds skip ESLint but continue to type-check and compile the app.
