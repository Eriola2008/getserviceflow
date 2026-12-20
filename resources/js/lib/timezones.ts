/**
 * Real IANA timezone identifiers from the browser's `Intl` data (`Intl.supportedValuesOf` is
 * supported by all evergreen browsers) — never a hand-maintained list that could drift from the
 * actual tzdata used for formatting. Falls back to a short common set on older engines.
 */
export function listIanaTimezones(): string[] {
    const intlWithSupportedValues = Intl as typeof Intl & {
        supportedValuesOf?: (key: 'timeZone') => string[];
    };

    if (typeof intlWithSupportedValues.supportedValuesOf === 'function') {
        return intlWithSupportedValues.supportedValuesOf('timeZone');
    }

    return [
        'UTC',
        'Africa/Lagos',
        'Africa/Cairo',
        'Africa/Johannesburg',
        'America/New_York',
        'America/Chicago',
        'America/Denver',
        'America/Los_Angeles',
        'America/Sao_Paulo',
        'America/Mexico_City',
        'Europe/London',
        'Europe/Paris',
        'Europe/Berlin',
        'Europe/Madrid',
        'Asia/Dubai',
        'Asia/Kolkata',
        'Asia/Shanghai',
        'Asia/Tokyo',
        'Asia/Singapore',
        'Australia/Sydney',
    ];
}
