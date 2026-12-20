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
 * International display format (mission de finalisation, devises internationales, Partie 6) :
 * dates as `DD/MM/YYYY`, times as 24h `HH:mm` — never locale-dependent ordering/AM-PM, regardless
 * of the viewer's browser locale. `'en-GB'` is a deliberate trick here (like `'en-CA'` below): with
 * explicit `day`/`month`/`year`/`hour`/`minute` components (never `dateStyle`/`timeStyle` shorthand,
 * which stays locale-dependent), it reliably renders `DD/MM/YYYY, HH:mm` — verified empirically,
 * not assumed. This changes ONLY the display format, never the timezone logic below (still the
 * organization's real timezone, never UTC/the browser's).
 */
const LOCALE = 'en-GB';

export function formatOrgDateTime(value: string, timeZone: string): string {
    return new Intl.DateTimeFormat(LOCALE, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone,
    }).format(new Date(value));
}

export function formatOrgDate(value: string, timeZone: string): string {
    return new Intl.DateTimeFormat(LOCALE, {
        day: '2-digit',
        month: '2-digit',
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
        day: '2-digit',
        month: '2-digit',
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
