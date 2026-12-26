# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

ServiceFlow — multi-tenant B2B SaaS for professional cleaning companies (customers, contracts/services with recurrence, scheduling/appointments, employee assignment, checklists & photo reports, manual invoicing, Paddle-based SaaS subscription billing). Laravel 13 (PHP 8.4) + React 19/TypeScript + Inertia.js 3 + Tailwind CSS 4 + PostgreSQL 16+.

**This repository is documentation-driven.** Before implementing any non-trivial feature, check `documentation/0X_*.md` for the relevant spec. `documentation/03_DATABASE_SCHEMA.md` and `documentation/02_TECHNICAL_ARCHITECTURE.md` are the tie-breakers whenever another doc disagrees with them. `PROJECT_MASTER_CONTEXT.md` has the full index and the locked architectural decisions; `DEVELOPMENT_RULES.md` has mandatory contributor rules (French); `IMPLEMENTATION_ROADMAP.md` tracks phase-by-phase status. Never treat `documentation/archive/` as current — it holds rejected decisions (Vue.js, MySQL, `tenant_id`, 7-role RBAC, ERP scope) kept only for history.

If a requested feature is marked V2/V3+/out-of-scope in `documentation/01_MVP_SPECIFICATIONS.md`, stop and get explicit confirmation before building it.

## Commands

```bash
composer run dev          # Laravel dev server + queue listener + Vite, concurrently (primary way to run locally)
npm run dev                # Vite only
npm run build               # production frontend build (vp build); run after frontend changes not reflected in UI
npx tsc --noEmit            # TypeScript type-check (also: npm run types:check)
npm run check / check:fix   # vp lint+format+types check, with autofix variant
vendor/bin/pint --dirty --format agent   # fix PHP style on changed files only (required before finishing any PHP change)
composer run lint:check     # pint --test, whole repo
php artisan test                         # full test suite (SQLite by default)
php artisan test --filter=testName       # single test
php artisan test path/to/FooTest.php     # single file
vendor/bin/pest path/to/FooTest.php      # pest directly, same filters work
composer run types:check    # phpstan / larastan
composer run ci:check        # npm check + tsc + full test suite (what CI runs)
```

Tests run against SQLite in-memory by default (`phpunit.xml`). A handful of real-locking tests under `tests/Feature/MultiTenant` and `tests/Unit/Support` require Postgres and use a separate config:

```bash
DB_CONNECTION=pgsql DB_HOST=127.0.0.1 DB_PORT=5432 \
DB_DATABASE=serviceflow_test DB_USERNAME=serviceflow DB_PASSWORD=your_password \
vendor/bin/pest -c phpunit.multitenant.xml
```

`DB_DATABASE` for that config must never point at the dev database — `RefreshDatabase` runs `migrate:fresh` (destructive) on every run.

## Architecture

### Multi-tenancy (read this before touching any organization-scoped model)

- Shared database, `organization_id` column on every org-scoped table (no per-tenant databases/schemas).
- `App\Support\TenantContext` holds the resolved organization for the current request. `App\Http\Middleware\ResolveOrganizationContext` resolves it: an explicit session selection (`current_organization_id`) if it matches an active membership, else the user's single active membership if they have exactly one, else the context stays **unresolved** — it is never guessed.
- `App\Models\Scopes\OrganizationScope` is a global scope applied via `App\Models\Concerns\BelongsToOrganization` on every tenant model. It is fail-closed: no resolved context → the query returns zero rows (`whereRaw('1 = 0')`), never "all organizations." The only escape hatch is `TenantContext::runAsSystem(fn () => ...)`, scoped to a single callback (used for things like consuming an invitation token before any session/org context exists) — never a global toggle.
- Never trust an `organization_id` passed from the frontend (header/query/body) to scope a query. Always resolve through `TenantContext`.

### Auth: three fully separate guards

Defined in `config/auth.php`, each with its own provider/table/session — a session on one guard never satisfies another:

- `web` — organization owners/managers/employees (`App\Models\User`), 3 fixed roles via `App\Enums\OrganizationRole` enum (`owner`/`manager`/`employee`), no permissions table.
- `customer` — the client portal (`App\Models\Customer`), routes in `routes/client.php`, prefixed `/client`, guarded by `guest:customer`/`auth:customer`. Has its own rate limiters (`client-login`, `client-register`) deliberately never shared with the `web` guard's `login` limiter.
- `platform` — Super Admin, routes in `routes/admin.php` under `auth:platform`, prefix `admin`. No business routes/screens exist yet by design (V3+); the file only establishes the structural separation.

Authorization within `web` is done via Laravel Policies (`app/Policies`), never frontend-only checks.

### Backend structure

- `app/Actions/<Domain>` — single-purpose action classes (invokable `handle()`), the primary place business logic lives; controllers stay thin and call into these. Wrap multi-step mutations in `DB::transaction`, write to `App\Models\ActivityLog` for auditable actions.
- `app/Exceptions/<Domain>` — domain-specific exceptions thrown by Actions.
- `app/Policies` — authorization, one per model, generally keyed off `OrganizationRole` and active-organization membership.
- `app/Enums` — status/role enums backing most state machines (`AppointmentStatus`, `ContractStatus`, `InvoiceStatus`, etc.) — check these before adding ad-hoc string statuses.
- `app/Support/TenantContext.php` — see multi-tenancy above.
- Routes are split across `routes/web.php` (organization app), `routes/client.php` (customer portal), `routes/admin.php` (platform/Super Admin), `routes/settings.php`.

### Frontend structure

- Inertia pages in `resources/js/pages/<domain>`, shared UI in `resources/js/components` (shadcn/ui primitives under `components/ui`).
- `resources/js/actions/` and `resources/js/routes/` are **generated by Laravel Wayfinder** (`@laravel/vite-plugin-wayfinder`) from PHP controllers/routes — don't hand-edit; they regenerate on `npm run dev`/`build`. Import controller-bound helpers from `@/actions/...`, named-route helpers from `@/routes/...`.
- Production Docker builds set `WAYFINDER_SKIP=true` and rely on the already-committed `actions/routes/wayfinder` output instead of regenerating mid-build (`vite.config.ts`, `Dockerfile`) — if you change a controller signature or route, regenerate locally with `npm run dev` or `npm run build` and commit the result.
- The toolchain is `vite-plus` (`vp` CLI) wrapping Vite/ESLint/Prettier/TS — `npm run check`/`check:fix` drive it, not raw `eslint`/`prettier`.

### Service worker / PWA

`/sw.js` is served by a route (`routes/web.php`), not a static file — its cache-busting version string is derived from the Vite manifest hash so the service worker's bytes change on every `npm run build`, which is what makes browsers detect a new deployed version. Don't replace it with a static `public/sw.js`.

<laravel-boost-guidelines>
=== foundation rules ===

# Laravel Boost Guidelines

## Foundational Context

This application is a Laravel application running on PHP 8.4. Always use the APIs that match the installed major version of each package — do not assume a version.

Before relying on a package's API, confirm its installed version:

- PHP packages: run `composer show --direct` to list direct dependencies with versions, or `composer show <vendor/package>` for a single package.
- JS packages: check `package.json` for the installed versions.

## Conventions

- You must follow all existing code conventions used in this application. When creating or editing a file, check sibling files for the correct structure, approach, and naming.
- Use descriptive names for variables and methods. For example, `isRegisteredForDiscounts`, not `discount()`.
- Check for existing components to reuse before writing a new one.

## Verification Scripts

- Do not create verification scripts or tinker when tests cover that functionality and prove they work. Unit and feature tests are more important.

## Application Structure & Architecture

- Stick to existing directory structure; don't create new base folders without approval.
- Do not change the application's dependencies without approval.

## Frontend Bundling

- If a frontend change doesn't show in the UI or you get a "Unable to locate file in Vite manifest" error, run `npm run build` or ask the user to run `npm run dev` or `composer run dev`.

## Documentation Files

- You must only create documentation files if explicitly requested by the user.

=== boost rules ===

# Laravel Boost

## Tools

- Laravel Boost is an MCP server with tools designed specifically for this application. Prefer Boost tools over manual alternatives like shell commands or file reads.
- Use `database-query` to run read-only queries against the database instead of writing raw SQL in tinker.
- Use `database-schema` to inspect table structure before writing migrations or models.
- Use `get-absolute-url` to resolve the correct scheme, domain, and port for project URLs. Always use this before sharing a URL with the user.
- Use `browser-logs` to read browser logs, errors, and exceptions. Only recent logs are useful, ignore old entries.

## Searching Documentation (IMPORTANT)

- Use `search-docs` before changes that depend on Laravel ecosystem APIs, behavior, configuration, or version-specific syntax. Skip it for copy-only edits and other changes where package documentation is irrelevant. Reuse sufficient results already in context instead of searching again.
- Pass a `packages` array to scope results when you know which packages are relevant.
- Use multiple broad, topic-based queries: `['rate limiting', 'routing rate limiting', 'routing']`. Expect the most relevant results first.
- Do not add package names to queries because package info is already shared. Use `test resource table`, not `filament 4 test resource table`.

### Search Syntax

1. Use words for auto-stemmed AND logic: `rate limit` matches both "rate" AND "limit".
2. Use `"quoted phrases"` for exact position matching: `"infinite scroll"` requires adjacent words in order.
3. Combine words and phrases for mixed queries: `middleware "rate limit"`.
4. Use multiple queries for OR logic: `queries=["authentication", "middleware"]`.

## Project Rules

- This project contains committed, area-grouped rules in `.ai/rules` when that directory exists, including path-scoped framework guidelines under `.ai/rules/boost`. Before you enter plan mode or create/edit any file, you MUST first: open @.ai/rules/index.md (it maps file globs to rule files), read every rule file whose globs cover the path(s) in scope, and run `grep -rin 'keyword' .ai/rules` to catch what a path match alone misses. Do not write code until you have read and are following every matching rule. If `.ai/rules` does not exist, continue without it.

## Artisan

- Run Artisan commands directly via the command line (e.g., `php artisan route:list`). Use `php artisan list` to discover available commands and `php artisan [command] --help` to check parameters.
- Inspect routes with `php artisan route:list`. Filter with: `--method=GET`, `--name=users`, `--path=api`, `--except-vendor`, `--only-vendor`.
- Read configuration values using dot notation: `php artisan config:show app.name`, `php artisan config:show database.default`. Or read config files directly from the `config/` directory.

## Tinker

- Execute PHP in app context for debugging and testing code. Do not create models without user approval, prefer tests with factories instead. Prefer existing Artisan commands over custom tinker code.
- Always use single quotes to prevent shell expansion: `php artisan tinker --execute 'Your::code();'`
    - Double quotes for PHP strings inside: `php artisan tinker --execute 'User::where("active", true)->count();'`

=== php rules ===

# PHP

- Always use curly braces for control structures, even for single-line bodies.
- Use PHP 8 constructor property promotion: `public function __construct(public GitHub $github) { }`. Do not leave empty zero-parameter `__construct()` methods unless the constructor is private.
- Use explicit return type declarations and type hints for all method parameters: `function isAccessible(User $user, ?string $path = null): bool`
- Use TitleCase for Enum keys: `FavoritePerson`, `BestLake`, `Monthly`.
- Prefer PHPDoc blocks over inline comments. Only add inline comments for exceptionally complex logic.
- Use array shape type definitions in PHPDoc blocks.

=== deployments rules ===

# Deployment

- Laravel can be deployed using [Laravel Cloud](https://cloud.laravel.com/), which is the fastest way to deploy and scale production Laravel applications.

=== tests rules ===

# Test Enforcement

- Add or update tests for behavior and logic changes when a test provides meaningful regression coverage.
- Pure copy, styling, and layout-only changes do not require new or updated tests.
- When test coverage applies, run the affected tests and ensure they pass.
- Test the changed behavior and its important failure modes, but do not add tests beyond them.
- Read the `testing-best-practices` skill before writing tests.

=== inertia-laravel/core rules ===

# Inertia

- Inertia creates fully client-side rendered SPAs without modern SPA complexity, leveraging existing server-side patterns.
- Components live in `resources/js/pages` (unless specified in `vite.config.js`). Use `Inertia::render()` for server-side routing instead of Blade views.
- ALWAYS use `search-docs` tool for version-specific Inertia documentation and updated code examples.
- IMPORTANT: Activate `inertia-react-development` when working with Inertia client-side patterns.

# Inertia v3

- Use all Inertia features from v1, v2, and v3. Check the documentation before making changes to ensure the correct approach.
- New v3 features: standalone HTTP requests (`useHttp` hook), optimistic updates with automatic rollback, layout props (`useLayoutProps` hook), instant visits, simplified SSR via `@inertiajs/vite` plugin, custom exception handling for error pages.
- Carried over from v2: deferred props, infinite scroll, merging props, polling, prefetching, once props, flash data.
- When using deferred props, add an empty state with a pulsing or animated skeleton.
- Axios has been removed. Use the built-in XHR client with interceptors, or install Axios separately if needed.
- `Inertia::lazy()` / `LazyProp` has been removed. Use `Inertia::optional()` instead.
- Prop types (`Inertia::optional()`, `Inertia::defer()`, `Inertia::merge()`) work inside nested arrays with dot-notation paths.
- SSR works automatically in Vite dev mode with `@inertiajs/vite` - no separate Node.js server needed during development.
- Event renames: `invalid` is now `httpException`, `exception` is now `networkError`.
- `router.cancel()` replaced by `router.cancelAll()`.
- The `future` configuration namespace has been removed - all v2 future options are now always enabled.

=== laravel/core rules ===

# Do Things the Laravel Way

- Use `php artisan make:` commands to create new files (i.e. migrations, controllers, models, etc.). You can list available Artisan commands using `php artisan list` and check their parameters with `php artisan [command] --help`.
- If you're creating a generic PHP class, use `php artisan make:class`.
- Pass `--no-interaction` to all Artisan commands to ensure they work without user input. You should also pass the correct `--options` to ensure correct behavior.

### Model Creation

- When creating new models, create useful factories and seeders for them too. Ask the user if they need any other things, using `php artisan make:model --help` to check the available options.

## APIs & Eloquent Resources

- For APIs, default to using Eloquent API Resources and API versioning unless existing API routes do not, then you should follow existing application convention.

## URL Generation

- When generating links to other pages, prefer named routes and the `route()` function.

## Testing

- When creating models for tests, use the factories for the models. Check if the factory has custom states that can be used before manually setting up the model.
- Faker: Use methods such as `$this->faker->word()` or `fake()->randomDigit()`. Follow existing conventions whether to use `$this->faker` or `fake()`.
- When creating tests, make use of `php artisan make:test [options] {name}` to create a feature test, and pass `--unit` to create a unit test. Most tests should be feature tests.

=== laravel/v13 rules ===

# Laravel 13

- Use `search-docs` for version-specific Laravel documentation and code examples before changes that depend on Laravel APIs or behavior.
- This project uses the streamlined Laravel 11+ structure: register middleware, exceptions, and routing in `bootstrap/app.php` and service providers in `bootstrap/providers.php`. There is no `app/Http/Kernel.php` or `app/Console/Kernel.php`, and commands in `app/Console/Commands/` auto-register.

## Database

- When modifying a column, the migration must include all of the attributes that were previously defined on the column. Otherwise, they will be dropped and lost.

- Laravel allows limiting eagerly loaded records natively, without external packages: `$query->latest()->limit(10);`.

### Models

- Casts can and likely should be set in a `casts()` method on a model rather than the `$casts` property. Follow existing conventions from other models.

=== wayfinder/core rules ===

# Laravel Wayfinder

Use Wayfinder to generate TypeScript functions for Laravel routes. Import from `@/actions/` (controllers) or `@/routes/` (named routes).

=== pint/core rules ===

# Laravel Pint Code Formatter

- If you have modified any PHP files, you must run `vendor/bin/pint --dirty --format agent` before finalizing changes to ensure your code matches the project's expected style.
- Do not run `vendor/bin/pint --test --format agent`, simply run `vendor/bin/pint --format agent` to fix any formatting issues.

=== pest/core rules ===

# Pest

- This project uses Pest. Create tests with `php artisan make:test --pest {name}`.
- Do not include the test suite directory in `{name}`. Use `SomeFeatureTest`, not `Feature/SomeFeatureTest`.
- Read the `testing-best-practices` skill for guidance on coverage, naming, structure, dependency isolation, and review.
- Do not delete tests or test files without approval. They are part of the application.

## Running Tests

- Run the narrowest set of tests that covers the change. Pass a file path or `--filter=testName` to `php artisan test --compact`.
- Rerun a test after each change to it.
- Run `vendor/bin/pest` to call the test runner directly. It accepts the same file path and `--filter=testName` arguments.

=== inertia-react/core rules ===

# Inertia + React

- IMPORTANT: Activate `inertia-react-development` when working with Inertia React client-side patterns.

</laravel-boost-guidelines>
