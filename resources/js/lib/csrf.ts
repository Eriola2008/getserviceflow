/**
 * Laravel's own SPA CSRF convention (what axios/Inertia do automatically under the hood) — no
 * meta tag needed: the `XSRF-TOKEN` cookie is set encrypted on every session, and Laravel's
 * `VerifyCsrfToken` middleware accepts it back unchanged as the `X-XSRF-TOKEN` header. Used by
 * the notification bell's `fetch()` calls, the only place in this app making a non-Inertia
 * request to a state-changing endpoint.
 */
export function xsrfHeader(): Record<string, string> {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);

    if (!match) {
        return {};
    }

    return { 'X-XSRF-TOKEN': decodeURIComponent(match[1]) };
}
