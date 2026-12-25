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
 * English display format (explicit product-owner request, 2026-12-24): "Dec 24, 2026", 24h
 * `HH:mm` times — never locale-dependent ordering/AM-PM, regardless of the viewer's browser
 * locale. `'en-US'` with explicit `day`/`month: 'short'`/`year`/`hour`/`minute` components (never
 * `dateStyle`/`timeStyle` shorthand, which stays locale-dependent) reliably renders this format.
 * This changes ONLY the display format, never the timezone logic below (still the organization's
 * real timezone, never UTC/the browser's), nor the currency-dependent locale in `lib/currency.ts`
 * (which stays `fr-FR`/`en-US`/... per the organization's own invoicing currency, not a language
 * preference) nor ServiceFlow's own USD subscription prices (`formatUsdPrice`).
 */
const LOCALE = 'en-US';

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
 * "Thu, Dec 24 · 11:26 PM" — the compact card format for the client portal (job cards, job
 * detail header, next-job hero card). 12h clock with AM/PM here deliberately, unlike the 24h
 * `formatOrgDateTime` used elsewhere: this is the one surface written for end customers rather
 * than business staff, who are used to AM/PM in everyday consumer apps.
 */
export function formatJobCardDateTime(value: string, timeZone: string): string {
    const datePart = new Intl.DateTimeFormat(LOCALE, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        timeZone,
    }).format(new Date(value));

    const timePart = new Intl.DateTimeFormat(LOCALE, {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone,
    }).format(new Date(value));

    return `${datePart} · ${timePart}`;
}

/**
 * Short relative countdown for the client portal's next-job hero card ("Today at 2:00 PM" /
 * "Tomorrow at 2:00 PM" / "In 5 days") — compares CALENDAR DAYS in the organization's timezone
 * (never a raw millisecond difference, which would misreport "Today"/"Tomorrow" near midnight for
 * a viewer in a different timezone than the organization).
 */
export function formatJobCountdown(value: string, timeZone: string): string {
    const todayKey = orgDateKey(new Date().toISOString(), timeZone);
    const targetKey = orgDateKey(value, timeZone);

    const timePart = new Intl.DateTimeFormat(LOCALE, {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone,
    }).format(new Date(value));

    if (targetKey === todayKey) {
        return `Today at ${timePart}`;
    }

    const dayDiff = Math.round(
        (new Date(`${targetKey}T00:00:00Z`).getTime() -
            new Date(`${todayKey}T00:00:00Z`).getTime()) /
            (1000 * 60 * 60 * 24),
    );

    if (dayDiff === 1) {
        return `Tomorrow at ${timePart}`;
    }

    if (dayDiff > 1) {
        return `In ${dayDiff} days`;
    }

    return `Today at ${timePart}`;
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
