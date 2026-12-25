# Deployment: keeping the database safe across deploys

This document exists because of one rule: **redeploying the site must never touch
user data.** The database (users, organizations, customers, invoices, subscriptions)
lives on a separate, persistent service from the application code. A deploy only
ever changes code; it must never drop, reset, or recreate the database.

## 1. Database: separate from app hosting, always

Use a managed Postgres instance that lives on its own host, independent of wherever
the app code runs. Options that work well with Laravel: Neon, Supabase, Railway,
Render, or DigitalOcean Managed Databases. Any of them gives you a persistent
Postgres server reachable over the network — not a file on the app server's disk.

Do **not** use:

- SQLite in production. It's a local file; most app hosts (Vercel, most container
  platforms) wipe the filesystem on every deploy, so the file — and every user in
  it — disappears.
- A database that lives "inside" the same container/project as the app code, if
  that platform recreates storage on redeploy.

Once you provision the managed database, you get a host, port, database name,
username, and password from the provider. Those five values are the only thing
that connects the app to its data — the app code never needs to know anything else.

## 2. Environment variables, not hardcoded values

Set these on the **hosting platform's dashboard** (environment variables / secrets
panel), never committed to git and never written into PHP/JS source:

```
DB_CONNECTION=pgsql
DB_HOST=<provider host>
DB_PORT=5432
DB_DATABASE=<provider database name>
DB_USERNAME=<provider username>
DB_PASSWORD=<provider password>
DB_SSLMODE=require        # most managed Postgres providers require TLS
```

`.env.example` already documents the shape of these (`DB_HOST`, `DB_USERNAME`,
`DB_PASSWORD`, etc.) — copy the keys, fill in the provider's real values only in
the platform's environment variable settings, never in a file that gets committed.

`config/database.php` defaults `DB_CONNECTION` to `pgsql` (not `sqlite`). This is
intentional: if the environment variable is ever missing or misconfigured in
production, the app fails loudly trying to reach a Postgres host that doesn't
exist, instead of silently falling back to a throwaway local SQLite file that
quietly loses every user on the next deploy.

Likewise, file storage (appointment photos) should use S3-compatible storage in
production, not the local disk, for the same reason — set:

```
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_DEFAULT_REGION=...
AWS_BUCKET=...
```

`UploadAppointmentPhotos` already reads `config('filesystems.default')` rather
than a hardcoded disk name, so setting `FILESYSTEM_DISK=s3` is enough — no code
change needed when you switch.

## 3. Safe deploy command sequence

Every deploy — no matter how small the change (a button, a text string, a CSS
tweak) — must run this sequence and nothing else against the database:

```sh
composer install --no-dev --optimize-autoloader
php artisan migrate --force
npm install
npm run build
php artisan config:cache
php artisan route:cache
```

`php artisan migrate --force` only **applies new migrations that haven't run
yet**. It never deletes a table or a row; it only adds what's new (new columns,
new tables). Existing data is untouched.

Never run, in production, under any circumstance:

- `php artisan migrate:fresh` — drops every table and rebuilds from scratch.
- `php artisan migrate:refresh` / `migrate:rollback` then re-migrate — same effect.
- `php artisan db:wipe` — drops all tables, views, and types.
- `php artisan db:seed` — (not destructive by itself in this repo, since
  `DatabaseSeeder` only creates one demo user, but it's not meant for production
  and should never run there).

As a hard backstop (not just a process rule), `app/Providers/AppServiceProvider.php`
calls `DB::prohibitDestructiveCommands(app()->isProduction())` on boot. This was
verified empirically: running `migrate:fresh --force`, `migrate:refresh --force`,
or `db:wipe --force` with `APP_ENV=production` set all abort with _"This command
is prohibited from running in this environment"_ — even with `--force`, even if
someone runs it by mistake or a deploy script is misconfigured. Plain
`migrate --force` is unaffected and works normally.

To add a new column or table, write a new migration file — never edit a migration
that has already run in production, and never reset the database to "fix" a
migration.

## 4. Architecture note: Vercel doesn't fit Laravel well

Vercel is built for serverless functions and static/edge frontends. Laravel
assumes:

- **Persistent-ish compute** for the request lifecycle (fine on Vercel's PHP
  runtime for HTTP requests), but
- **A scheduler/cron trigger** for the three scheduled commands in
  `routes/console.php`:
    - `organizations:expire-invitations` (daily)
    - `appointments:generate` (daily)
    - `subscriptions:send-trial-reminders` (hourly)

    Vercel has no built-in persistent cron runner for Laravel's scheduler. You'd
    need an external pinger (e.g. Vercel Cron Jobs calling a signed HTTP endpoint
    that runs `php artisan schedule:run`, or a third-party cron service) to trigger
    these on schedule.

- **A queue worker process** (`QUEUE_CONNECTION=database` is already configured)
  — this needs a long-running `php artisan queue:work` process, which Vercel's
  serverless model doesn't provide natively.

Platforms built around a persistent process model — Railway, Render, Fly.io, a
plain VPS with Laravel Forge/Ploi, or DigitalOcean App Platform — map onto
Laravel's assumptions without extra plumbing: one process serves HTTP, one runs
`queue:work`, one runs the scheduler via a real OS cron entry. If the final choice
is Vercel anyway, budget for building the cron/queue workaround as a separate
piece of work — it is not solved by anything in this repository today.

Whichever host you pick for the _code_, the database stays external and
persistent per section 1 — that part of the guarantee doesn't change based on
where the app runs.

## 5. Verifying the Paddle webhook actually works in production

Locally, Paddle's servers cannot reach `127.0.0.1` to deliver a webhook at all —
that's why `/billing` falls back to verifying the payment directly against
Paddle's API right after checkout (`BillingController::success`,
`FetchPaddleTransaction`, `ApplyPaddleRenewalTransaction`). In production, with a
real public HTTPS domain, the webhook is the primary path and should be
confirmed working with real deliveries, not just assumed:

1. **Paddle Dashboard → Developer Tools → Notifications** (make sure you're
   looking at the right mode, Sandbox vs Live, matching `PADDLE_SANDBOX` in your
   production `.env`). Your notification destination should show
   `https://getserviceflow.shop/paddle/webhook`. Click into it — Paddle logs
   every delivery attempt here: timestamp, HTTP status code returned, and the
   full response body. A `200` with `{"received":true}` means it worked; a
   `401` means the signature check failed (wrong `PADDLE_WEBHOOK_SECRET` in
   production — it's a different secret per notification destination, never
   reused from Sandbox); anything else means the request never reached your
   app correctly (check your host's firewall/routing).
2. **Do one real test purchase** against the live site (smallest plan/duration,
   refundable from the Paddle Dashboard afterward) and confirm, in order:
    - Paddle Dashboard shows the webhook delivered with status `200`.
    - `SELECT * FROM paddle_webhook_events ORDER BY id DESC LIMIT 1;` on the
      production database shows a new row for that event.
    - `SELECT * FROM subscriptions WHERE organization_id = ...;` shows
      `last_renewal_transaction_id` set to that transaction's `txn_...` id,
      `status = 'active'`, and the correct `plan`/`current_period_end`.
    - The billing page itself shows "Current plan" for the plan you just paid
      for.
3. **Application logs** (`storage/logs/laravel.log`, or wherever your host
   aggregates them): `FetchPaddleTransaction` and
   `GeneratePaddleCustomerPortalSession` both log a `warning` on any failed
   Paddle API call — searching for `Paddle transaction lookup failed` or
   `Paddle customer portal session request failed` surfaces API-side problems
   (wrong `PADDLE_API_KEY`, Paddle outage, etc.) distinct from webhook-delivery
   problems.

Because transaction application is idempotent
(`subscriptions.last_renewal_transaction_id`), it's safe to have both paths
active in production at once — if the webhook and the success-page check both
end up processing the same transaction, the second one is a no-op rather than
double-extending the subscription.

## 6. Sending email as support@getserviceflow.shop

This is **not a Paddle problem and not a Netlify problem** — Paddle's own
emails (receipts, payment confirmations) are sent independently by Paddle from
its own domain; this is purely about getting _this app's own_ transactional
emails (welcome, password reset, appointment/job notifications, invoices) to
actually deliver instead of landing in spam or being rejected outright.

Any mail provider you use must be able to prove to receiving mail servers that
it's authorized to send as `@getserviceflow.shop`. That proof is two DNS
records added in Hostinger's DNS zone for the domain — not something this
codebase can do for you, since it requires access to the domain's actual DNS
panel:

- **SPF**: a `TXT` record on `getserviceflow.shop` listing the mail provider
  as an authorized sender.
- **DKIM**: a `TXT` record (usually at a subdomain like
  `brevo1._domainkey.getserviceflow.shop`) with a cryptographic key your
  provider generates — this is what actually lets receiving servers verify
  the email wasn't spoofed.

Two real options:

1. **Hostinger's own email hosting** (if your Hostinger plan includes it, or
   as a paid add-on) — gives you a real `support@getserviceflow.shop` mailbox
   with its own SMTP credentials, visible in Hostinger's control panel. Put
   those credentials directly into `MAIL_HOST`/`MAIL_USERNAME`/`MAIL_PASSWORD`
   in production. Hostinger's panel also auto-adds the matching SPF/DKIM
   records for you in this case.
2. **Brevo (recommended, free)** — free tier sends up to 300 emails/day,
   doesn't require any Hostinger email add-on. Steps: create a free Brevo
   account → add `getserviceflow.shop` as a sender domain → Brevo shows you
   the exact SPF/DKIM `TXT` records to add → add them in Hostinger's DNS zone
   (Hostinger → Domains → DNS / Name Servers) → once Brevo shows the domain as
   verified (can take a few hours to propagate), set these on Railway
   (`MAIL_FROM_ADDRESS=support@getserviceflow.shop` already set in
   `.env.production`):
    ```
    MAIL_MAILER=brevo
    BREVO_API_KEY=<Brevo → SMTP & API → API Keys → Generate a new API key>
    ```
    **Use `MAIL_MAILER=brevo` (Brevo's HTTP API), never `MAIL_MAILER=smtp`, on
    Railway** — confirmed in production (2026-12-24) that Railway's outbound
    SMTP (port 2525, also tried 587) times out after ~61s regardless of
    credentials, a common cloud-host network restriction, not a configuration
    problem. The API transport (`App\Mail\Transport\BrevoApiTransport`) sends
    over HTTPS (port 443) instead and isn't affected. SMTP (`MAIL_HOST`/
    `MAIL_PORT`/`MAIL_USERNAME`/`MAIL_PASSWORD`) still works fine for local
    development, where outbound SMTP isn't blocked.

Until one of these is done, `MAIL_MAILER=log` (or an unverified sender) means
emails either don't send at all or get flagged as spam/spoofed — this is a one-
time setup, not something that needs redoing on future deploys.

## 7. Deploying to Railway (chosen host — domain-only at Hostinger)

Railway doesn't take a drag-and-drop ZIP upload the way Netlify does — it
deploys from a GitHub repository (or its CLI).

**Builder history (why there's a `Dockerfile`, not a `nixpacks.toml`):** the
first two deploy attempts used Railway's automatic Nixpacks builder and both
failed at the exact same build step with `mkdir -p /app/node_modules/.cache:
no active session for ...`, with the identical session ID recurring across
attempts even after fixing the `nixpacks.toml` config itself — a strong
signal this was stuck at the Railway builder/cache level for this specific
service, not something a config change alone could fix. Switched to a plain
`Dockerfile` (`railway.json` explicitly forces `"builder": "DOCKERFILE"`,
since a service that previously built with Nixpacks can keep that setting
cached even once a Dockerfile is added) to sidestep Nixpacks' build pipeline
entirely rather than keep chasing the same stuck cache.

One non-obvious thing the Dockerfile has to account for: this app's
`npm run build` internally runs `php artisan wayfinder:generate`
(`@laravel/vite-plugin-wayfinder`, verified by reading its source) to
generate typed routes from Laravel's real route definitions — so PHP, a
`composer install`, and a bootable Laravel app have to exist _before_ the
frontend build step, which is why the Dockerfile is single-stage (PHP image
with Node installed into it) rather than a typical clean two-stage
Node-then-PHP split.

**One-time setup:**

1. Create a free [GitHub](https://github.com) account if you don't have one,
   create a new **private** repository, and push this code to it (the
   `serviceflow-deploy.zip` you have is this exact codebase — unzip it,
   `git init`, `git add .`, `git commit`, then follow GitHub's "push an
   existing repository" instructions for your new repo).
2. Create a free [Railway](https://railway.com) account, "New Project" →
   "Deploy from GitHub repo" → select your repo.
3. In the same Railway project, "New" → "Database" → "Add PostgreSQL" — this
   gives you a real, separate, persistent Postgres instance (exactly the
   separation-of-concerns this whole setup has been built around).
4. In your web service's "Variables" tab, add every variable from
   `.env.production` in this repo, **except** `DB_*` — for those, Railway's
   Postgres plugin provides its own connection variables; map them instead:
   `DB_CONNECTION=pgsql`, `DB_HOST=${{Postgres.PGHOST}}`,
   `DB_PORT=${{Postgres.PGPORT}}`, `DB_DATABASE=${{Postgres.PGDATABASE}}`,
   `DB_USERNAME=${{Postgres.PGUSER}}`, `DB_PASSWORD=${{Postgres.PGPASSWORD}}`
   (Railway's variable reference syntax — it fills these in automatically from
   the Postgres service you added in step 3).
5. Also add `PORT` is set automatically by Railway — don't set it yourself.
6. **If this is an existing service that previously built with Nixpacks**
   (not a brand-new "Deploy from GitHub repo"), explicitly confirm the
   builder switched: service → Settings → Build → "Builder" should read
   **Dockerfile**. `railway.json` in this repo forces this, but a service's
   cached builder choice can lag — if it still shows Nixpacks, select
   Dockerfile manually there before redeploying.
7. Deploy. Railway gives you a `*.up.railway.app` URL once it's live — test
   the site there first.
8. Point your domain: in Railway, add `getserviceflow.shop` as a custom
   domain on the web service — Railway shows you a CNAME/A record to add. Add
   that record in Hostinger's DNS zone for the domain (Hostinger → Domains →
   DNS/Name Servers). Propagation can take up to a few hours.

**Every future change** (new page, text edit, new feature): push the updated
code to the same GitHub repo (`git add . && git commit && git push`) — Railway
automatically rebuilds and redeploys. The Postgres database is a separate
Railway service untouched by this; per section 3, the build only ever runs
`migrate --force` (additive), never `migrate:fresh`/`db:seed`. Your users,
their sessions, and their data are never affected by a code deploy.

**Known caveat (documented by other Railway/Laravel users, not specific to
this app):** Railway's scheduler/cron reliability for the 3 scheduled
commands (`organizations:expire-invitations`, `appointments:generate`,
`subscriptions:send-trial-reminders`) has occasional reported issues. If you
notice these not firing reliably, a reliable free fallback is an external
cron pinger (e.g. [cron-job.org](https://cron-job.org), free) hitting a
dedicated signed endpoint that runs `php artisan schedule:run` — not set up
in this codebase today since it's an extra piece of work only worth doing if
the built-in Railway cron actually proves unreliable for you.
