# ServiceFlow

ServiceFlow is a multi-tenant SaaS for professional cleaning companies: customers, contracts/services with recurrence, scheduling/appointments, employee assignment, checklists & reports (with photos), manual invoicing/payment tracking, and a self-service organization/billing model on top of Paddle.

Built with Laravel 13 (PHP 8.3+), React 19 + TypeScript + Inertia.js 3 + Tailwind CSS 4, and PostgreSQL 16+.

## Documentation

This repository is documentation-driven. Before changing anything, read:

- `PROJECT_MASTER_CONTEXT.md` — product summary and binding architectural decisions.
- `DEVELOPMENT_RULES.md` — mandatory rules for any contributor (human or AI agent).
- `IMPLEMENTATION_ROADMAP.md` — phase-by-phase status, what's done, what's deliberately deferred.
- `documentation/0X_*.md` — detailed specs per domain (database schema, security/permissions, business logic, UI/UX, testing, deployment, etc.).

`documentation/03_DATABASE_SCHEMA.md` and `documentation/02_TECHNICAL_ARCHITECTURE.md` are the tie-breakers whenever another document disagrees with them.

## Requirements

- PHP 8.3+ with the `pgsql`, `gd` (or `imagick`), and `intl` extensions.
- Composer.
- Node.js 20+ and npm.
- PostgreSQL 16+.

## Setup

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Create the database and user referenced by `DB_*` in `.env` (defaults to a local `serviceflow` database/role), then:

```bash
php artisan migrate
npm run build   # or `npm run dev` for local development
php artisan serve
```

### Environment variables

All required variables are listed in `.env.example` with inline explanations. Notably:

- `DB_*` — PostgreSQL connection. SQLite works for the test suite but is not the target production database (see Testing below).
- `MAIL_*` — defaults to the `log` driver; the only transactional email sent in V1 is the team member invitation.
- `PADDLE_*` — SaaS subscription billing (see below). Safe to leave empty: the billing page explicitly shows a "not configured yet" state rather than a broken or fake checkout.

Never commit a real `.env` or real secret values.

## Subscriptions (Paddle)

ServiceFlow's own SaaS subscription (what an organization pays ServiceFlow, distinct from the manual invoices an organization issues to _its_ customers) is billed through [Paddle](https://www.paddle.com) as Merchant of Record. See `config/paddle.php` and `documentation/11_SUBSCRIPTION_AND_SAAS_BILLING.md` for the full picture; `IMPLEMENTATION_ROADMAP.md` ("Mission Paddle") documents exactly what is implemented.

To enable it in an environment, set in `.env`:

```
PADDLE_API_KEY=            # server secret — never exposed to the frontend
PADDLE_CLIENT_SIDE_TOKEN=  # public, safe to expose to Paddle.js (checkout only)
PADDLE_WEBHOOK_SECRET=     # used to verify the Paddle-Signature header
PADDLE_SANDBOX=true        # keep true until using real production Paddle credentials

# One-time (never recurring) Paddle price per plan and duration — 9 total, 3 plans x 1/3/6 months.
PADDLE_PRICE_ID_STARTER_1M=
PADDLE_PRICE_ID_STARTER_3M=
PADDLE_PRICE_ID_STARTER_6M=
PADDLE_PRICE_ID_GROWTH_1M=
PADDLE_PRICE_ID_GROWTH_3M=
PADDLE_PRICE_ID_GROWTH_6M=
PADDLE_PRICE_ID_PRO_1M=
PADDLE_PRICE_ID_PRO_3M=
PADDLE_PRICE_ID_PRO_6M=
```

Until `PADDLE_CLIENT_SIDE_TOKEN` and all 9 duration price IDs above are set, the `/billing` page stays in its explicit "not configured" state and no checkout can be started. `PADDLE_PRICE_ID_STARTER`/`GROWTH`/`PRO` (no duration) still exist as an optional, legacy fallback for a historical webhook code path — the billing page itself never checks them. Once a real subscription exists (`PADDLE_API_KEY` set and a Paddle customer has paid), the billing page also offers a "Manage subscription" link generated through Paddle's customer portal API — this has only been implemented and tested against a faked HTTP response in this environment; it has not been exercised against a real Paddle account and must be validated with real sandbox/production credentials before launch.

The webhook endpoint is `POST /paddle/webhook` — point your Paddle notification settings at `{APP_URL}/paddle/webhook`.

## Testing

```bash
php artisan test
```

Runs against SQLite by default (fast, but a handful of concurrency tests under `tests/Concurrency/` require real row-locking behavior and are skipped on SQLite). To run the **entire** suite, including those, against real PostgreSQL:

```bash
DB_CONNECTION=pgsql DB_HOST=127.0.0.1 DB_PORT=5432 \
DB_DATABASE=serviceflow_test DB_USERNAME=serviceflow DB_PASSWORD=your_password \
php artisan test
```

Other checks expected to pass before considering any change complete:

```bash
npx tsc --noEmit         # TypeScript type-check
npm run build             # production frontend build
./vendor/bin/pint --test  # PHP code style
```

## Multi-tenancy & security

Every organization-scoped table carries `organization_id` and is filtered by a global Eloquent scope (`BelongsToOrganization` + `TenantContext`) resolved from the authenticated user's active membership — never from client input. Authorization is enforced through Laravel Policies on every sensitive endpoint, independent of what the frontend shows. See `documentation/04_SECURITY_AND_PERMISSIONS.md` and the isolation test suite under `tests/Feature/MultiTenant/`.

## Progressive Web App

ServiceFlow ships a minimal installable PWA (`public/manifest.webmanifest`, `public/sw.js`, `public/offline.html`): Cache First for static build assets, Network First with an offline fallback page for navigations, Network Only (no interception at all) for authentication/account routes. No business or financial data is ever cached — see `documentation/02_TECHNICAL_ARCHITECTURE.md` §9 for the exact scope boundary (richer offline sync described elsewhere in `documentation/` is V2+, not implemented).

## Deployment

Not yet automated. See `documentation/09_DEPLOYMENT_AND_DEVOPS.md` for the target production architecture (Linux, Nginx, HTTPS, PostgreSQL, a queue worker on the `database` driver, the scheduler, and backups) and `IMPLEMENTATION_ROADMAP.md` for what remains before a pilot deployment.
