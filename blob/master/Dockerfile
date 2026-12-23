FROM php:8.3-cli

# On dit à Laravel de sauter Wayfinder, pour toujours
ENV WAYFINDER_SKIP=true
ENV COMPOSER_ALLOW_SUPERUSER=1

WORKDIR /app

# Extensions PHP nécessaires pour Laravel
RUN apt-get update && apt-get install -y \
    git unzip curl libpng-dev libonig-dev libxml2-dev libzip-dev zip \
    && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd zip \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Node 20 pour Vite
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs

# Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY . .

RUN composer install --no-dev --optimize-autoloader --no-interaction
RUN if [ -f package.json ]; then npm ci && npm run build; fi

RUN chmod -R 775 storage bootstrap/cache
RUN php artisan config:clear || true
RUN php artisan route:clear || true
RUN php artisan view:clear || true

EXPOSE 8000

CMD sh -c "php artisan serve --host=0.0.0.0 --port=${PORT:-8000}"
