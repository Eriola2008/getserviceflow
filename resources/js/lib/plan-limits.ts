/**
 * Single formatting point for a `null` = unlimited plan limit (employees, jobs/month, etc.) —
 * `null` must always render as "Unlimited" (translated by the caller), never a stand-in number (no
 * 9999, no borrowing another limit's value). Backend-side, the single source of truth is
 * `App\Enums\SubscriptionPlan`. `unlimitedLabel` is passed in rather than hardcoded since this is
 * a plain `lib/` function, not a component — it can't call `useAppLanguage()` itself.
 */
export function formatPlanLimit(
    limit: number | null,
    unlimitedLabel: string,
): string {
    return limit === null ? unlimitedLabel : String(limit);
}

/**
 * "{used} / {limit} {noun}" or "{used} {noun} ({unlimitedLabel})" when `limit` is `null`.
 */
export function formatPlanUsage(
    used: number,
    limit: number | null,
    noun: string,
    unlimitedLabel: string,
): string {
    return limit === null
        ? `${used} ${noun} (${unlimitedLabel})`
        : `${used} / ${limit} ${noun}`;
}
