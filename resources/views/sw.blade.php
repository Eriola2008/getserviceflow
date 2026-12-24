/**
 * ServiceFlow Service Worker — V1 scope only (02_TECHNICAL_ARCHITECTURE.md §9):
 * Cache First for static build assets, Network First (never cached) + offline
 * fallback page for HTML navigations, Network Only (no interception at all)
 * for sensitive/account routes. No business data, no financial data, and no
 * API/mutation response is ever cached — this worker never touches non-GET
 * requests.
 *
 * Served via a route (routes/web.php), not a static public file: CACHE_VERSION
 * below is derived from the Vite build manifest hash, never hand-maintained.
 * Every `npm run build` changes this file's bytes, which is how a service
 * worker actually detects there's a new version to install — a static file
 * with a hardcoded version string would silently keep serving stale JS to
 * already-visited browsers forever, since its own bytes would never change
 * across deploys.
 */

const CACHE_VERSION = '{{ $version }}';

const PRECACHE_URLS = [
    '/offline.html',
    '/manifest.webmanifest',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/icons/icon-maskable-512.png',
    '/favicon.ico',
    '/favicon-16x16.png',
    '/favicon-32x32.png',
    '/favicon-48x48.png',
    '/apple-touch-icon.png',
];

const STATIC_ASSET_RE = /^\/(build\/|icons\/|manifest\.webmanifest$|favicon|apple-touch-icon\.png$|offline\.html$)/;

// Sensitive/account routes: never intercepted, always go straight to the
// network — matches "Network Only" for connexion/déconnexion/paramètres.
const NEVER_INTERCEPT_RE = /^\/(login|logout|register|forgot-password|reset-password|settings|user|two-factor|passkeys|email\/verify|confirm-password)(\/|$)/;

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(CACHE_VERSION)
            .then((cache) => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE_VERSION)
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

async function cacheFirst(request) {
    const cached = await caches.match(request);

    if (cached) {
        return cached;
    }

    const response = await fetch(request);

    if (response.ok) {
        const cache = await caches.open(CACHE_VERSION);
        cache.put(request, response.clone());
    }

    return response;
}

async function networkFirstNavigation(request) {
    try {
        // Never cached: dashboard/list HTML can contain organization-scoped
        // business data, which must never be written to the static cache.
        return await fetch(request);
    } catch {
        const offline = await caches.match('/offline.html');

        return offline ?? Response.error();
    }
}

self.addEventListener('fetch', (event) => {
    const { request } = event;

    if (request.method !== 'GET') {
        return;
    }

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) {
        return;
    }

    if (STATIC_ASSET_RE.test(url.pathname)) {
        event.respondWith(cacheFirst(request));

        return;
    }

    if (NEVER_INTERCEPT_RE.test(url.pathname)) {
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(networkFirstNavigation(request));
    }
});

// Push notifications (client portal + team, 2026-12-24): the payload shape is whatever
// `NotificationChannels\WebPush\WebPushMessage::toArray()` serializes (`title`/`body`/`data`,
// `data.url` set explicitly by every notification's `toWebPush()`) — never business data beyond
// what's already shown in-app via the notification bell (`database` channel), so a device that
// already has an old cached payload showing is never a data-leak concern.
self.addEventListener('push', (event) => {
    if (!event.data) {
        return;
    }

    let payload;

    try {
        payload = event.data.json();
    } catch {
        return;
    }

    const title = payload.title ?? 'ServiceFlow';
    const options = {
        body: payload.body ?? '',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        data: { url: payload.data?.url ?? '/' },
    };

    event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    const targetUrl = event.notification.data?.url ?? '/';

    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
            for (const client of clients) {
                if (client.url === targetUrl && 'focus' in client) {
                    return client.focus();
                }
            }

            if (self.clients.openWindow) {
                return self.clients.openWindow(targetUrl);
            }
        }),
    );
});
