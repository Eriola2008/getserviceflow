/**
 * Single formatting point for a `null` = unlimited plan limit (employees, jobs/month, etc.) —
 * `null` must always render as "Unlimited", never a stand-in number (no 9999, no borrowing another
 * limit's value). Backend-side, the single source of truth is `App\Enums\SubscriptionPlan`.
 */
export function formatPlanLimit(limit: number | null): string {
    return limit === null ? 'Unlimited' : String(limit);
}

/**
 * "{used} / {limit} {noun}" or "{used} {noun} (unlimited)" when `limit` is `null`.
 */
export function formatPlanUsage(
    used: number,
    limit: number | null,
    noun: string,
): string {
    return limit === null
        ? `${used} ${noun} (unlimited)`
        : `${used} / ${limit} ${noun}`;
}
