# Single-stage by necessity, not oversight: this app's `npm run build` shells out to
# `php artisan wayfinder:generate` (@laravel/vite-plugin-wayfinder, verified by reading its
# source) to generate typed routes from the real Laravel route definitions — so PHP, Composer's
# installed vendor/, and a bootable app MUST already exist before the frontend build step runs.
# A clean "Node-only" build stage copied from a multi-stage Dockerfile tutorial would fail here.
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
# starts, never baked into this image. This placeholder exists only so the artisan commands
# below (package:discover, wayfinder:generate inside `npm run build` next) have a bootable
# Laravel app to work with — none of them touch a database. Laravel's dotenv loader never
# overrides a REAL environment variable that's already set, so this is always safely superseded
# by Railway's real variables at runtime; not a security risk to leave in the image. Must come
# AFTER composer install, never before: `php artisan` itself needs `vendor/autoload.php`, which
# only exists once composer has actually finished (caught by testing this locally before
# pushing — the previous version of this file had this backwards).
RUN cp .env.example .env && php artisan key:generate --force && php artisan package:discover --ansi

RUN npm ci && npm run build && rm -rf node_modules

EXPOSE 8080

# migrate/config:cache/route:cache deliberately run HERE (container start), never during the
# `docker build` above: Railway's real environment variables (DB_HOST, APP_KEY, etc., set in the
# service's Variables tab) are only injected when the container starts, never during the
# isolated build step — caching config against the placeholder .env above would silently bake in
# the wrong settings if done at build time instead.
CMD php artisan migrate --force \
    && php artisan config:cache \
    && php artisan route:cache \
    && php artisan serve --host=0.0.0.0 --port=${PORT:-8080}
