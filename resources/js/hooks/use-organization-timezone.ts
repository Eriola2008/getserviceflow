import { usePage } from '@inertiajs/react';

/**
 * 'UTC' fallback only applies before any organization is resolved (onboarding) — never used once
 * an organization exists, since `organization.timezone` is always populated server-side.
 */
export function useOrganizationTimezone(): string {
    const { organization } = usePage().props;

    return organization?.timezone ?? 'UTC';
}
