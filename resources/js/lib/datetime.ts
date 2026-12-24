/**
 * Shared date/time formatting. Two distinct cases, never confused:
 *
 * - True instants (appointments' `scheduled_start_at`/`scheduled_end_at`, `started_at`,
 *   `completed_at`, activity log timestamps, report `submitted_at`...) carry real time-of-day
 *   meaning and MUST be displayed in the organization's timezone — never the viewer's browser
 *   timezone, so every member of an organization sees the same operational hours regardless of
 *   where they are physically located (audit priority pre-Phase 10).
 * - Pure calendar dates with no time component (`invoices.due_date`/`issue_date`, plain
 *   `YYYY-MM-DD` strings) are parsed by `Date()` as UTC midnight per the ECMAScript spec — if
 *   formatted with any other timezone (including the organization's), a negative-offset viewer
 *   could see the previous day. These must always format with `timeZone: 'UTC'`, never the
 *   organization's timezone, to avoid an off-by-one-day display bug.
 */

/**
 * Format d'affichage français (demande explicite du porteur du projet, finition "produit payant",
 * 2026-12-24) : "24 déc. 2026", heures en 24h `HH:mm` — jamais d'AM/PM ambigu, `'fr-FR'` donne ce
 * format nativement avec des composants explicites (`day`/`month: 'short'`/`year`/`hour`/`minute`,
 * jamais `dateStyle`/`timeStyle` qui resterait dépendant de la locale du navigateur). Ne concerne
 * que CET affichage — jamais la devise propre à chaque organisation (`lib/currency.ts`, qui reste
 * `fr-FR`/`en-US`/... selon la devise réelle choisie par l'organisation, pas une préférence de
 * langue) ni les prix USD de l'abonnement ServiceFlow lui-même (`formatUsdPrice`).
 */
const LOCALE = 'fr-FR';

export function formatOrgDateTime(value: string, timeZone: string): string {
    return new Intl.DateTimeFormat(LOCALE, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone,
    }).format(new Date(value));
}

export function formatOrgDate(value: string, timeZone: string): string {
    return new Intl.DateTimeFormat(LOCALE, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone,
    }).format(new Date(value));
}

export function formatOrgTime(value: string, timeZone: string): string {
    return new Intl.DateTimeFormat(LOCALE, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone,
    }).format(new Date(value));
}

export function formatCalendarDate(value: string): string {
    return new Intl.DateTimeFormat(LOCALE, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(value));
}

/**
 * `YYYY-MM-DD` of a true instant AS SEEN in the organization's timezone — never a raw slice of
 * the UTC ISO string, which would bucket an appointment into the wrong calendar day near local
 * midnight (e.g. 23:30 UTC = 00:30 the NEXT day in Lagos). `en-CA` is a deliberate trick: that
 * locale formats dates as `YYYY-MM-DD` natively, with no manual string assembly.
 */
export function orgDateKey(value: string, timeZone: string): string {
    return new Intl.DateTimeFormat('en-CA', { timeZone }).format(
        new Date(value),
    );
}
