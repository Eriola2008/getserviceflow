import { Head, Link, usePage } from '@inertiajs/react';
import {
    Check,
    CheckCircle2,
    CreditCard,
    ExternalLink,
    TriangleAlert,
    X,
} from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { BILLING_PLAN_FEATURES } from '@/data/billing-plan-features';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { usePaddleCheckout } from '@/hooks/use-paddle-checkout';
import { formatUsdPrice } from '@/lib/currency';
import { formatOrgDate } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import { index as billingIndex } from '@/routes/billing';
import { collaborators } from '@/routes/organization';
import type {
    BillingSubscription,
    ManageSubscriptionUrl,
    PaddleConfig,
    RenewalDurationMonths,
    SubscriptionPlanDefinition,
    SubscriptionStatusValue,
} from '@/types';

const RENEWAL_DURATIONS: RenewalDurationMonths[] = [1, 3, 6];

type Props = {
    subscription: BillingSubscription;
    manageSubscriptionUrl: ManageSubscriptionUrl;
    paddle: PaddleConfig;
    employeesActiveCount: number;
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

type PendingSwitch = {
    plan: SubscriptionPlanDefinition;
    months: RenewalDurationMonths;
};

export default function BillingIndex({
    subscription,
    manageSubscriptionUrl,
    paddle,
    employeesActiveCount,
}: Props) {
    const { organization, subscriptionPlans } = usePage().props;
    const timezone = useOrganizationTimezone();
    const { isReady, openCheckout } = usePaddleCheckout(
        paddle.client_side_token,
        paddle.sandbox,
    );
    const [months, setMonths] = useState<RenewalDurationMonths>(1);
    const [pendingSwitch, setPendingSwitch] = useState<PendingSwitch | null>(
        null,
    );

    const currentPlan = subscription.plan
        ? subscriptionPlans.find((plan) => plan.id === subscription.plan)
        : undefined;

    // Seule source du total affiché/facturé pour une formule + une durée — jamais une
    // multiplication locale (`monthly_price_usd * months`), qui donnerait un montant différent du
    // Price Paddle (`pri_...`) réellement associé à ce couple formule/durée (ce total EST déjà le
    // simple multiple linéaire du prix mensuel, voir `SubscriptionPlan::renewalPriceUsd()` —
    // aucune remise 3/6 mois réelle n'existe côté Paddle, confirmé 2026-12-22).
    function totalPriceFor(
        plan: SubscriptionPlanDefinition,
        forMonths: RenewalDurationMonths,
    ): number {
        return plan.renewal_prices_usd[String(forMonths)];
    }

    function priceIdFor(
        plan: SubscriptionPlanDefinition,
        forMonths: RenewalDurationMonths,
    ): string | null {
        return paddle.renewal_price_ids[plan.id]?.[String(forMonths)] ?? null;
    }

    function startCheckout(
        plan: SubscriptionPlanDefinition,
        forMonths: RenewalDurationMonths,
    ) {
        const priceId = priceIdFor(plan, forMonths);

        if (!priceId || !organization) {
            return;
        }

        openCheckout(
            priceId,
            { organization_id: organization.id },
            paddle.success_url,
        );
    }

    // Correction explicite (limites d'employés par formule) : un changement de formule — pas
    // seulement un renouvellement de la même — se décide désormais ici. Une rétrogradation qui
    // dépasserait la limite d'employés de la cible n'ouvre jamais le checkout directement : elle
    // ouvre d'abord un avertissement (voir le Dialog plus bas). L'application réelle (suspendre
    // les employés en trop) reste exclusivement côté serveur, au moment du paiement confirmé par
    // webhook (`SyncEmployeeAccessWithPlanLimit`) — ce avertissement est une aide, jamais la seule
    // protection.
    function handlePlanButtonClick(
        plan: SubscriptionPlanDefinition,
        forMonths: RenewalDurationMonths,
    ) {
        const isCurrentPlan = plan.id === subscription.plan;
        const wouldExceedLimit =
            !isCurrentPlan &&
            plan.employee_limit !== null &&
            employeesActiveCount > plan.employee_limit;

        if (wouldExceedLimit) {
            setPendingSwitch({ plan, months: forMonths });

            return;
        }

        startCheckout(plan, forMonths);
    }

    function confirmForcedDowngrade() {
        if (!pendingSwitch) {
            return;
        }

        startCheckout(pendingSwitch.plan, pendingSwitch.months);
        setPendingSwitch(null);
    }

    // Correction explicite (demande du porteur du projet, 2026-12-23) : jamais "Renouveler" (sous-
    // entend un recomptage depuis zéro, qui n'est jamais ce que fait `RenewSubscription` — les
    // jours restants ne sont jamais perdus). "Extend my subscription" invite clairement à payer
    // à l'avance sans attendre l'échéance, sur la formule déjà choisie (essai ou payante).
    function buttonLabel(plan: SubscriptionPlanDefinition): string {
        if (plan.id === subscription.plan) {
            return 'Extend my subscription';
        }

        return subscription.plan ? 'Switch to this plan' : 'Choose this plan';
    }

    const daysRemaining = subscription.days_remaining;

    // Uniquement pertinent pour un abonnement réellement payant actif (jamais pendant l'essai,
    // déjà couvert par `is_trialing`/`trialDaysLeft` séparément) — `null` sinon, pour que la
    // section d'affichage ci-dessous sache qu'il n'y a rien à montrer de plus ici.
    const periodDisplayStatus: 'active' | 'expiring_soon' | 'expired' | null =
        subscription.status === 'active' && daysRemaining !== null
            ? daysRemaining < 0
                ? 'expired'
                : daysRemaining <= 3
                  ? 'expiring_soon'
                  : 'active'
            : null;

    const PERIOD_STATUS_LABELS = {
        active: 'Active',
        expiring_soon: 'Expiring soon',
        expired: 'Expired',
    } as const;

    const PERIOD_STATUS_VARIANTS = {
        active: 'success',
        expiring_soon: 'warning',
        expired: 'destructive',
    } as const;

    const trialDaysLeft = subscription.trial_ends_at
        ? Math.max(
              0,
              Math.ceil(
                  (new Date(subscription.trial_ends_at).getTime() -
                      Date.now()) /
                      (1000 * 60 * 60 * 24),
              ),
          )
        : null;

    return (
        <>
            <Head title="Billing" />

            <div className="max-w-5xl space-y-6">
                <Heading
                    title="Billing"
                    description="Your ServiceFlow subscription"
                />

                <Card>
                    <CardHeader>
                        <CardTitle>ServiceFlow plan</CardTitle>
                        <CardDescription>
                            All plans are billed by Paddle, our payment provider
                            and merchant of record. Currency conversion and tax
                            calculation are handled entirely by Paddle.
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
                            {periodDisplayStatus && (
                                <Badge
                                    variant={
                                        PERIOD_STATUS_VARIANTS[
                                            periodDisplayStatus
                                        ]
                                    }
                                    data-test="billing-period-status"
                                >
                                    {PERIOD_STATUS_LABELS[periodDisplayStatus]}
                                </Badge>
                            )}
                        </div>

                        {/* Toujours affiché dès qu'une formule a été choisie (demande explicite,
                            2026-12-24) : `display_period_*` retombe sur les dates d'essai tant
                            qu'aucun paiement réel n'a eu lieu, jamais masqué pendant le trial
                            comme l'étaient `current_period_start`/`current_period_end` seuls. */}
                        {subscription.display_period_start &&
                            subscription.display_period_end && (
                                <dl
                                    className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4"
                                    data-test="billing-period-details"
                                >
                                    <div>
                                        <dt className="text-muted-foreground">
                                            Start date
                                        </dt>
                                        <dd className="font-medium">
                                            {formatOrgDate(
                                                subscription.display_period_start,
                                                timezone,
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted-foreground">
                                            Expiration date
                                        </dt>
                                        <dd className="font-medium">
                                            {formatOrgDate(
                                                subscription.display_period_end,
                                                timezone,
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted-foreground">
                                            Days remaining
                                        </dt>
                                        <dd className="font-medium">
                                            {subscription.display_days_remaining !==
                                            null
                                                ? Math.max(
                                                      0,
                                                      subscription.display_days_remaining,
                                                  )
                                                : '—'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted-foreground">
                                            Status
                                        </dt>
                                        <dd className="font-medium">
                                            {periodDisplayStatus
                                                ? PERIOD_STATUS_LABELS[
                                                      periodDisplayStatus
                                                  ]
                                                : STATUS_LABELS[
                                                      subscription.status
                                                  ]}
                                        </dd>
                                    </div>
                                </dl>
                            )}

                        {subscription.is_trialing && (
                            <p className="flex items-start gap-2 rounded-md border border-dashed border-info/30 bg-info/5 p-3 text-sm text-muted-foreground">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-info" />
                                {trialDaysLeft} day
                                {trialDaysLeft === 1 ? '' : 's'} left in your
                                free trial on the{' '}
                                {currentPlan?.label ?? subscription.plan} plan.
                                Pay any time below to lock in your plan — your
                                trial continues until it ends or you pay.
                            </p>
                        )}

                        {subscription.is_trial_expired && (
                            <p className="flex items-start gap-2 rounded-md border border-dashed border-destructive/30 bg-destructive/5 p-3 text-sm text-muted-foreground">
                                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                                Your free trial has ended. Pay below to unlock
                                your account — your clients, jobs, invoices and
                                all your other data are safe and have not been
                                deleted.
                            </p>
                        )}

                        {subscription.status === 'active' && (
                            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                <CheckCircle2 className="size-4 text-success" />
                                Your subscription is active. Thank you for using
                                ServiceFlow. You can pay in advance any time
                                below — your remaining days are never lost.
                            </p>
                        )}

                        {(subscription.status === 'past_due' ||
                            subscription.status === 'paused') && (
                            <p className="flex items-start gap-2 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                                There's a problem with your last payment. Pay
                                below to reactivate your subscription.
                            </p>
                        )}

                        {manageSubscriptionUrl && (
                            <ManageSubscriptionLink
                                url={manageSubscriptionUrl}
                                label="Manage subscription"
                            />
                        )}
                    </CardContent>
                </Card>

                {/* Les 3 formules restent TOUJOURS visibles avec prix/limites/avantages, que
                    Paddle soit configuré ou non (demande explicite, 2026-12-24) — seul le
                    paiement réel dépend de `paddle.ready`, jamais le choix/la comparaison des
                    formules. Le bouton se désactive avec un libellé explicite plutôt que de
                    masquer les cartes entières. */}
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                            {paddle.ready ? (
                                <>
                                    You'll be redirected to Paddle's secure
                                    checkout — we never see or store your card
                                    details, and any plan change is only applied
                                    once Paddle confirms the payment to our
                                    server. Billing renews automatically every{' '}
                                    {months} month
                                    {months === 1 ? '' : 's'} at the price shown
                                    until you cancel — you can manage or cancel
                                    anytime once your subscription is active.
                                </>
                            ) : (
                                'Compare the 3 plans and pick the one that fits — online payment is being set up and will be available shortly.'
                            )}
                        </p>
                        <div className="flex gap-2">
                            {RENEWAL_DURATIONS.map((duration) => (
                                <Button
                                    key={duration}
                                    type="button"
                                    size="sm"
                                    variant={
                                        months === duration
                                            ? 'default'
                                            : 'outline'
                                    }
                                    onClick={() => setMonths(duration)}
                                    data-test={`billing-duration-${duration}`}
                                >
                                    {duration} month{duration === 1 ? '' : 's'}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {!paddle.ready && (
                        <p className="flex items-start gap-2 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                            Online payment isn't configured yet for this
                            environment. Pricing below is accurate and ready —
                            no payment can be started until Paddle is set up.
                        </p>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {subscriptionPlans.map((plan, index) => {
                            const total = totalPriceFor(plan, months);
                            const perMonth = total / months;
                            const isCurrentPlan = plan.id === subscription.plan;
                            const features = BILLING_PLAN_FEATURES[plan.id];

                            return (
                                <Card
                                    key={plan.id}
                                    variant="panel"
                                    className={cn(
                                        'flex animate-fade-in-up flex-col transition-transform duration-300 hover:-translate-y-1',
                                        isCurrentPlan
                                            ? 'border-primary ring-1 ring-primary'
                                            : plan.is_most_popular &&
                                                  'border-success/40 shadow-md',
                                    )}
                                    style={{
                                        animationDelay: `${index * 90}ms`,
                                    }}
                                    data-test={`billing-plan-${plan.id}`}
                                >
                                    <CardHeader>
                                        <CardTitle className="flex items-center justify-between text-base">
                                            {plan.label}
                                            {isCurrentPlan ? (
                                                <Badge variant="success">
                                                    Current plan
                                                </Badge>
                                            ) : (
                                                plan.is_most_popular && (
                                                    <Badge variant="outline">
                                                        Most popular
                                                    </Badge>
                                                )
                                            )}
                                        </CardTitle>
                                        <CardDescription>
                                            {plan.employee_limit === null
                                                ? 'Unlimited employees'
                                                : `Up to ${plan.employee_limit} employee${plan.employee_limit === 1 ? '' : 's'}`}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex flex-1 flex-col gap-4">
                                        <div>
                                            <div className="flex items-baseline gap-1">
                                                <span
                                                    key={months}
                                                    className="animate-price-pop text-3xl font-semibold tracking-tight"
                                                    data-test={`billing-total-${plan.id}`}
                                                >
                                                    {formatUsdPrice(total)}
                                                </span>
                                                <span className="text-sm text-muted-foreground">
                                                    total / {months} month
                                                    {months === 1 ? '' : 's'}
                                                </span>
                                            </div>
                                            {months !== 1 && (
                                                <p className="text-xs text-muted-foreground">
                                                    ({formatUsdPrice(perMonth)}{' '}
                                                    / month)
                                                </p>
                                            )}
                                        </div>

                                        <ul className="flex flex-1 flex-col gap-2 text-sm">
                                            {features.included.map((label) => (
                                                <li
                                                    key={label}
                                                    className="flex items-start gap-2"
                                                >
                                                    <Check className="mt-0.5 size-4 shrink-0 text-success" />
                                                    <span className="text-foreground">
                                                        {label}
                                                    </span>
                                                </li>
                                            ))}
                                            {features.excluded.map((label) => (
                                                <li
                                                    key={label}
                                                    className="flex items-start gap-2 text-muted-foreground"
                                                >
                                                    <X className="mt-0.5 size-4 shrink-0" />
                                                    <span>{label}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                    <CardFooter>
                                        <Button
                                            className="w-full transition-all duration-300 hover:scale-[1.03] hover:shadow-glow"
                                            variant={
                                                isCurrentPlan
                                                    ? 'outline'
                                                    : 'default'
                                            }
                                            onClick={() =>
                                                handlePlanButtonClick(
                                                    plan,
                                                    months,
                                                )
                                            }
                                            disabled={!paddle.ready || !isReady}
                                            data-test={`billing-choose-${plan.id}`}
                                        >
                                            <CreditCard />
                                            {paddle.ready
                                                ? buttonLabel(plan)
                                                : 'Payment coming soon'}
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </div>

            <Dialog
                open={pendingSwitch !== null}
                onOpenChange={(open) => !open && setPendingSwitch(null)}
            >
                <DialogContent data-test="downgrade-warning-dialog">
                    <DialogHeader>
                        <DialogTitle>
                            You have {employeesActiveCount} active employee
                            {employeesActiveCount === 1 ? '' : 's'}
                        </DialogTitle>
                        <DialogDescription>
                            To switch to the {pendingSwitch?.plan.label} plan at{' '}
                            {pendingSwitch &&
                                formatUsdPrice(
                                    totalPriceFor(
                                        pendingSwitch.plan,
                                        pendingSwitch.months,
                                    ),
                                )}{' '}
                            ({pendingSwitch?.months} month
                            {pendingSwitch?.months === 1 ? '' : 's'}), you must
                            first remove employees to keep only{' '}
                            {pendingSwitch?.plan.employee_limit}, or stay on
                            your current plan.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="flex-col gap-2 sm:flex-col">
                        <div className="flex w-full flex-col gap-2 sm:flex-row">
                            <Button
                                asChild
                                variant="outline"
                                className="flex-1"
                            >
                                <Link href={collaborators()}>
                                    Remove employees
                                </Link>
                            </Button>
                            <Button
                                variant="default"
                                className="flex-1"
                                onClick={() => setPendingSwitch(null)}
                            >
                                Stay on my current plan
                            </Button>
                        </div>
                        <button
                            type="button"
                            onClick={confirmForcedDowngrade}
                            className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
                            data-test="confirm-forced-downgrade"
                        >
                            Continue anyway and downgrade — employees over the
                            new limit will be blocked until you upgrade again
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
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
