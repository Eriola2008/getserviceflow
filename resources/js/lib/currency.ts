/**
 * Single source of truth for money formatting across the app. Previously duplicated as a local
 * `formatMoney()` (hardcoded `'en-US'`) in 8 pages — wrong for an organization whose own currency
 * isn't USD (e.g. XOF should render "11 400 F CFA" with French grouping, never US-style
 * "XOF 11,400.00"). This is about an ORGANIZATION'S OWN business currency (what it invoices its
 * own customers in) — unrelated to ServiceFlow's own USD-only Paddle subscription billing.
 *
 * XOF and XAF are never conflated: `Intl.NumberFormat` renders them with genuinely different
 * strings ("F CFA" vs "FCFA") because they are different ISO 4217 codes, not a display trick here.
 * A currency with no distinct symbol in its locale (e.g. GNF) falls back to showing its ISO code,
 * which is correct — never hidden behind an invented symbol.
 */
const LOCALE_BY_CURRENCY: Record<string, string> = {
    XOF: 'fr-FR',
    XAF: 'fr-FR',
    GNF: 'fr-FR',
    EUR: 'fr-FR',
    NGN: 'en-NG',
    GHS: 'en-GH',
    USD: 'en-US',
    CAD: 'en-CA',
};

const DEFAULT_LOCALE = 'en-US';

export function formatMoney(
    amount: string | number,
    currencyCode: string,
): string {
    const locale = LOCALE_BY_CURRENCY[currencyCode] ?? DEFAULT_LOCALE;

    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currencyCode,
    }).format(Number(amount));
}

/**
 * ServiceFlow's own USD-only Paddle subscription billing (/billing page) — always "$XX.XX",
 * never locale-dependent, unlike `formatMoney()` above (an organization's own invoicing
 * currency). Single call site for this exact string shape so every price on that page (all 3
 * plan cards, all 3 durations, the downgrade dialog) is guaranteed identical, never formatted
 * ad hoc per call site.
 */
export function formatUsdPrice(amount: number): string {
    return `$${amount.toFixed(2)}`;
}
