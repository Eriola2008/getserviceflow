# `npm run build` normally shells out to `php artisan wayfinder:generate --with-form`
# (@laravel/vite-plugin-wayfinder) to generate typed routes from Laravel's real route
# definitions — this failed in this exact isolated Docker build step (no DB reachable, unlike a
# real dev machine or CI with a provisioned Postgres service) even with a placeholder .env/APP_KEY
# present. Fixed at the source (vite.config.ts, WAYFINDER_SKIP) rather than papering over it here:
# WAYFINDER_SKIP=true below skips that plugin entirely during this build, relying on
# resources/js/actions|routes|wayfinder/ already being committed to the repo (removed from
# .gitignore for exactly this reason) and current as of the last `npm run build` run locally —
# regenerate and commit them again after any route change, the same way you'd commit any other
# generated-but-tracked file.
#
# If a build on Railway still shows a `composer install` command WITHOUT `--no-dev` (or any
# step that doesn't appear below at all), Railway is not actually building from this file —
# check Settings → Build → Builder actually reads "Dockerfile", not Nixpacks.
FROM php:8.4-cli

WORKDIR /app

# Composer refuses to run as root without this and prints a (harmless but noisy) warning —
# Docker containers run as root by default unless a USER directive says otherwise, which this
# Dockerfile deliberately doesn't add (keeps the build simple; this is a build-time image, not a
# multi-tenant shared host).
ENV COMPOSER_ALLOW_SUPERUSER=1

# System libraries + PHP extensions this app actually uses — matches the verified working local
# dev environment exactly (bcmath, exif, gd, intl, mbstring, pdo_pgsql, pgsql, zip), not a guess.
RUN apt-get update && apt-get install -y --no-install-recommends \
        libpq-dev \
        libicu-dev \
        libzip-dev \
        libpng-dev \
        libjpeg62-turbo-dev \
        libfreetype6-dev \
        libonig-dev \
        unzip \
        git \
        curl \
        ca-certificates \
        gnupg \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" pdo_pgsql pgsql intl zip gd bcmath exif mbstring \
    && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# .dockerignore excludes .env/.env.production/.git/vendor/node_modules/etc — see that file.
COPY . .
RUN mkdir -p storage/framework/sessions storage/framework/views storage/framework/cache/data storage/app/public bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# --no-dev: never install Pest/PHPUnit/Larastan/Pint in the production image — this app's own
# tests already ran in CI before this code was pushed, they have no reason to exist on the
# server. --no-scripts: composer's default post-install scripts would otherwise try to run
# `php artisan package:discover` implicitly mid-install — before `vendor/autoload.php` itself is
# fully written, this can race; running it explicitly as its own step right after (once
# `composer install` has actually finished) is the same end result without that implicit
# ordering risk.
RUN composer install --no-dev --optimize-autoloader --no-interaction --no-scripts

# Build-only placeholder environment — NEVER the real one. The real secrets live exclusively in
# Railway's Variables tab, injected as real environment variables when the container actually
# starts. This placeholder exists only so `package:discover` below has a bootable Laravel app to
# work with — it never touches a database. Laravel's dotenv loader never overrides a REAL
# environment variable that's already set, so in principle this is always safely superseded by
# Railway's real variables at runtime — but a real production incident (DB_HOST resolving to
# 127.0.0.1/DB_DATABASE to "serviceflow", EXACTLY this placeholder's values, despite Railway's
# real DB_* variables being confirmed set) showed that trusting that precedence alone isn't
# enough: `rm .env` below removes the file from the final image entirely, right after the one
# command that actually needs it, so there is no placeholder left to ever read, by any means, at
# runtime — Laravel then has no choice but to rely purely on real environment variables. Must
# come AFTER composer install, never before: `php artisan` itself needs `vendor/autoload.php`,
# which only exists once composer has actually finished (caught by testing this locally before
# pushing — an earlier version of this file had this backwards).
RUN cp .env.example .env && php artisan key:generate --force && php artisan package:discover --ansi && rm .env

RUN npm ci && WAYFINDER_SKIP=true npm run build && rm -rf node_modules

EXPOSE 8080

# migrate deliberately runs HERE (container start), never during the `docker build` above:
# Railway's real environment variables (DB_HOST, APP_KEY, etc., set in the service's Variables
# tab) are only injected when the container starts, never during the isolated build step.
#
# `config:clear`/`route:clear` run FIRST, unconditionally, before anything else: a stale
# `bootstrap/cache/config.php` was found in production containing an entirely different (older,
# Laravel-10-shaped) config/app.php's content — `providers`/`aliases`/`asset_url`/`frontend_url`
# keys that don't exist anywhere in this repository's actual config/app.php (confirmed by hashing
# the real on-disk file, which matched git exactly) — and `APP_ENV` resolving to the `.env.example`
# placeholder's `local` default instead of Railway's real variables. No `config:cache`/
# `route:cache` here anymore: at this app's traffic volume the parse-on-every-request cost is
# negligible, and it's not worth re-introducing a cache that has already caused a real,
# hard-to-diagnose production outage once.
#
# The guard right before `migrate` turns "every page 500s with a cryptic Postgres connection
# error" into an immediate, readable failure IN RAILWAY'S OWN DEPLOY LOGS the moment DB_HOST is
# missing or still the loopback default — exactly the symptom from the incident above (DB_HOST
# resolving to 127.0.0.1 despite Railway's dashboard allegedly having a real value set). This
# can never produce a false positive against a real Postgres: `postgres.railway.internal` (or
# any real host) never equals "127.0.0.1" or an empty string.
CMD php artisan config:clear \
    && php artisan route:clear \
    && if [ -z "$DB_HOST" ] || [ "$DB_HOST" = "127.0.0.1" ]; then \
        echo "FATAL: DB_HOST is '$DB_HOST' — not a real Postgres host. Set it in Railway's Variables tab for THIS service (not the Postgres service) and redeploy." >&2; \
        exit 1; \
    fi \
    && php artisan migrate --force \
    && php artisan serve --host=0.0.0.0 --port=${PORT:-8080}
