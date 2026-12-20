import { Head, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    CreditCard,
    ExternalLink,
    TriangleAlert,
} from 'lucide-react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { usePaddleCheckout } from '@/hooks/use-paddle-checkout';
import { formatOrgDate } from '@/lib/datetime';
import { index as billingIndex } from '@/routes/billing';
import type {
    BillingSubscription,
    ManageSubscriptionUrl,
    PaddleConfig,
    SubscriptionPlanId,
    SubscriptionStatusValue,
} from '@/types';

type Props = {
    subscription: BillingSubscription;
    manageSubscriptionUrl: ManageSubscriptionUrl;
    paddle: PaddleConfig;
};

const STATUS_LABELS: Record<SubscriptionStatusValue, string> = {
    none: 'No active subscription',
    trialing: 'Free trial',
    active: 'Active',
    past_due: 'Past due',
    paused: 'Paused',
    canceled: 'Canceled',
};

const STATUS_VARIANTS: Record<
    SubscriptionStatusValue,
    'success' | 'warning' | 'outline' | 'destructive'
> = {
    none: 'outline',
    trialing: 'outline',
    active: 'success',
    past_due: 'destructive',
    paused: 'warning',
    canceled: 'destructive',
};

export default function BillingIndex({
    subscription,
    manageSubscriptionUrl,
    paddle,
}: Props) {
    const { organization, subscriptionPlans } = usePage().props;
    const timezone = useOrganizationTimezone();
    const { isReady, openCheckout } = usePaddleCheckout(
        paddle.client_side_token,
        paddle.sandbox,
    );

    function subscribeTo(planId: SubscriptionPlanId) {
        const priceId = paddle.price_ids[planId];

        if (!priceId || !organization) {
            return;
        }

        openCheckout(priceId, { organization_id: organization.id });
    }

    const trialDaysLeft = subscription.trial_ends_at
        ? Math.max(
              0,
              Math.ceil(
                  (new Date(subscription.trial_ends_at).getTime() - Date.now()) /
                      (1000 * 60 * 60 * 24),
              ),
          )
        : null;

    const needsPlanSelection =
        subscription.status === 'none' ||
        subscription.is_trial_expired ||
        (subscription.is_trialing && subscription.status === 'trialing');

    return (
        <>
            <Head title="Billing" />

            <div className="max-w-3xl space-y-6">
                <Heading
                    title="Billing"
                    description="Your ServiceFlow subscription"
                />

                <Card>
                    <CardHeader>
                        <CardTitle>ServiceFlow plan</CardTitle>
                        <CardDescription>
                            All plans are billed monthly by Paddle, our payment
                            provider and merchant of record. Currency conversion
                            and tax calculation are handled entirely by Paddle.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge
                                variant={STATUS_VARIANTS[subscription.status]}
                            >
                                {STATUS_LABELS[subscription.status]}
                            </Badge>
                            {subscription.plan && (
                                <Badge variant="outline" className="capitalize">
                                    {subscription.plan}
                                </Badge>
                            )}
                            {paddle.sandbox && (
                                <Badge variant="outline">Sandbox mode</Badge>
                            )}
                            {subscription.current_period_end && (
                                <span className="text-sm text-muted-foreground">
                                    Renews{' '}
                                    {formatOrgDate(
                                        subscription.current_period_end,
                                        timezone,
                                    )}
                                </span>
                            )}
                        </div>

                        {subscription.is_trialing && (
                            <p className="flex items-start gap-2 rounded-md border border-dashed border-info/30 bg-info/5 p-3 text-sm text-muted-foreground">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-info" />
                                {trialDaysLeft} day{trialDaysLeft === 1 ? '' : 's'}{' '}
                                left in your free trial, with full Growth-level
                                access. Choose a plan any time below — your trial
                                continues until it ends or you subscribe.
                            </p>
                        )}

                        {subscription.is_trial_expired && (
                            <p className="flex items-start gap-2 rounded-md border border-dashed border-destructive/30 bg-destructive/5 p-3 text-sm text-muted-foreground">
                                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                                Your free trial has ended. Choose a plan and pay
                                to unlock your account — your clients,
                                appointments, invoices and all your other data
                                are safe and have not been deleted.
                            </p>
                        )}

                        {subscription.status === 'active' ? (
                            <div className="space-y-3">
                                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <CheckCircle2 className="size-4 text-success" />
                                    Your subscription is active. Thank you for
                                    using ServiceFlow.
                                </p>
                                {manageSubscriptionUrl && (
                                    <ManageSubscriptionLink
                                        url={manageSubscriptionUrl}
                                        label="Manage subscription (change plan, cancel)"
                                    />
                                )}
                            </div>
                        ) : subscription.status === 'past_due' ||
                          subscription.status === 'paused' ? (
                            <div className="space-y-3">
                                <p className="flex items-start gap-2 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                                    <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                                    There's a problem with your subscription
                                    payment. Update your payment method with
                                    Paddle to keep your subscription active.
                                </p>
                                {manageSubscriptionUrl ? (
                                    <ManageSubscriptionLink
                                        url={manageSubscriptionUrl}
                                        label="Update payment method"
                                    />
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        Contact Paddle support directly to
                                        update your payment method for this
                                        subscription.
                                    </p>
                                )}
                            </div>
                        ) : paddle.ready && needsPlanSelection ? (
                            <div className="space-y-3">
                                <p className="text-sm text-muted-foreground">
                                    Choose a plan to subscribe. You'll be
                                    redirected to Paddle's secure checkout — we
                                    never see or store your card details, and
                                    your subscription is only activated once
                                    Paddle confirms the payment to our server
                                    (never from this page alone).
                                </p>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    {subscriptionPlans.map((plan) => (
                                        <Button
                                            key={plan.id}
                                            variant={plan.is_most_popular ? 'default' : 'outline'}
                                            onClick={() => subscribeTo(plan.id)}
                                            disabled={!isReady}
                                            data-test={`subscribe-${plan.id}`}
                                            className="flex h-auto flex-col items-start gap-1 py-3"
                                        >
                                            <span className="flex items-center gap-2 text-sm font-semibold">
                                                <CreditCard className="size-4" />
                                                {plan.label}
                                            </span>
                                            <span className="text-xs font-normal opacity-80">
                                                ${plan.monthly_price_usd} / month
                                            </span>
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <p className="flex items-start gap-2 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                                <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                                Paddle billing is not configured yet for this
                                environment. This page is ready to accept
                                subscriptions as soon as a Paddle client-side
                                token and the 3 plan prices are configured — no
                                payment can be started here until then.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

function ManageSubscriptionLink({
    url,
    label = 'Manage subscription',
}: {
    url: string;
    label?: string;
}) {
    return (
        <Button variant="outline" asChild>
            <a href={url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                {label}
            </a>
        </Button>
    );
}

BillingIndex.layout = {
    breadcrumbs: [{ title: 'Billing', href: billingIndex() }],
};
