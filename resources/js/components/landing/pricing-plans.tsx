import { Link, usePage } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatUsdPrice } from '@/lib/currency';
import { useLandingLanguage } from '@/lib/landing-i18n';
import { register } from '@/routes';
import type {
    RenewalDurationMonths,
    SubscriptionPlanDefinition,
    SubscriptionPlanId,
} from '@/types/billing';

const DURATIONS: RenewalDurationMonths[] = [1, 3, 6];

/**
 * Les trois mêmes cartes sont utilisées sur la page d'accueil (aperçu) et sur `/pricing`
 * (comparaison complète) — les chiffres viennent de la prop Inertia partagée
 * `subscriptionPlans` (sérialisation de `App\Enums\SubscriptionPlan`), jamais dupliqués en dur ici.
 */
export default function PricingPlans() {
    const { strings } = useLandingLanguage();
    const { subscriptionPlans, subscriptionTrialDays } = usePage().props;
    const copy = strings.pricing;
    const [months, setMonths] = useState<RenewalDurationMonths>(1);

    const byId = (id: SubscriptionPlanId) =>
        subscriptionPlans.find((plan) => plan.id === id);
    const starter = byId('starter');
    const growth = byId('growth');
    const pro = byId('pro');

    if (!starter || !growth || !pro) {
        return null;
    }

    const commonIncluded = (plan: SubscriptionPlanDefinition): string[] => {
        const included = [
            copy.comparisonRows[0]?.label,
            copy.comparisonRows[1]?.label,
            copy.comparisonRows[2]?.label,
            copy.comparisonRows[3]?.label,
        ].filter((label): label is string => Boolean(label));

        if (plan.has_financial_dashboard) {
            included.push(
                copy.comparisonRows[4]?.label ?? 'Financial dashboard',
            );
        }

        if (plan.has_full_reports) {
            included.push(copy.comparisonRows[5]?.label ?? 'Full reports');
        }

        included.push(`${copy.supportPrefix} (${plan.support_response_time})`);

        return included;
    };

    const cards: Array<{
        plan: SubscriptionPlanDefinition;
        tagline: string;
        badge?: string;
        notIncluded: string[];
    }> = [
        {
            plan: starter,
            tagline: copy.starter.tagline,
            notIncluded: copy.starter.notIncluded,
        },
        {
            plan: growth,
            tagline: copy.growth.tagline,
            badge: copy.growth.badge,
            notIncluded: copy.growth.notIncluded,
        },
        {
            plan: pro,
            tagline: copy.pro.tagline,
            notIncluded: copy.pro.notIncluded,
        },
    ];

    return (
        <div>
            <div className="mx-auto mb-6 flex justify-center">
                <Badge
                    variant="outline"
                    className="border-success/30 bg-success/10 text-success"
                >
                    {copy.trialBadge.replace(
                        '14',
                        String(subscriptionTrialDays),
                    )}
                </Badge>
            </div>

            <div className="mx-auto mb-3 flex justify-center gap-2">
                {DURATIONS.map((duration) => (
                    <Button
                        key={duration}
                        type="button"
                        size="sm"
                        variant={months === duration ? 'default' : 'outline'}
                        onClick={() => setMonths(duration)}
                        data-test={`pricing-duration-${duration}`}
                    >
                        {copy.durationLabels[duration]}
                    </Button>
                ))}
            </div>

            <p
                key={months}
                className="mb-8 animate-fade-in-up text-center text-sm text-muted-foreground"
                data-test="pricing-billing-cadence"
            >
                {copy.billingCadenceLabels[months]}
            </p>

            <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map(({ plan, tagline, badge, notIncluded }, index) => {
                    const isPopular = plan.is_most_popular;
                    const total = plan.renewal_prices_usd[String(months)];
                    const perMonthEquivalent = total / months;

                    return (
                        <Card
                            key={plan.id}
                            variant="panel"
                            className={cn(
                                'relative flex h-full animate-fade-in-up flex-col transition-transform duration-300 hover:-translate-y-1',
                                isPopular
                                    ? 'border-success/40 shadow-lg lg:-translate-y-2 lg:scale-[1.04] lg:hover:-translate-y-3'
                                    : 'border-border/70',
                            )}
                            style={{ animationDelay: `${index * 90}ms` }}
                        >
                            {badge && (
                                <Badge
                                    variant="success"
                                    className="absolute -top-3 left-1/2 -translate-x-1/2 shadow-sm"
                                >
                                    {badge}
                                </Badge>
                            )}

                            <CardHeader>
                                <p className="text-sm font-semibold text-muted-foreground uppercase">
                                    {plan.label}
                                </p>
                                <div className="flex items-baseline gap-1">
                                    <span
                                        key={months}
                                        className="animate-price-pop text-4xl font-semibold tracking-tight text-foreground"
                                    >
                                        {formatUsdPrice(total)}
                                    </span>
                                    <span className="text-sm text-muted-foreground">
                                        {months === 1
                                            ? copy.perMonth
                                            : copy.billedOnceSuffix}
                                    </span>
                                </div>
                                {months !== 1 && (
                                    <p className="text-xs text-muted-foreground">
                                        {formatUsdPrice(perMonthEquivalent)}{' '}
                                        {copy.perMonth}
                                    </p>
                                )}
                                <p className="text-sm text-muted-foreground">
                                    {tagline}
                                </p>
                            </CardHeader>

                            <CardContent className="flex flex-1 flex-col gap-4">
                                <div className="flex flex-wrap gap-2 text-sm">
                                    <span className="rounded-full bg-muted px-3 py-1 font-medium text-foreground">
                                        {plan.employee_limit ?? copy.unlimited}{' '}
                                        {copy.employeesLabel}
                                    </span>
                                    <span className="rounded-full bg-muted px-3 py-1 font-medium text-foreground">
                                        {plan.appointments_per_month_limit ??
                                            copy.unlimited}{' '}
                                        {copy.appointmentsLabel}
                                    </span>
                                </div>

                                <ul className="flex flex-col gap-2">
                                    {commonIncluded(plan).map((label) => (
                                        <li
                                            key={label}
                                            className="flex items-start gap-2 text-sm"
                                        >
                                            <Check className="mt-0.5 size-4 shrink-0 text-success" />
                                            <span className="text-foreground">
                                                {label}
                                            </span>
                                        </li>
                                    ))}
                                    {notIncluded.map((label) => (
                                        <li
                                            key={label}
                                            className="flex items-start gap-2 text-sm text-muted-foreground"
                                        >
                                            <X className="mt-0.5 size-4 shrink-0" />
                                            <span>{label}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>

                            <CardFooter>
                                {/* `success` (green) is reserved for completed/validated status
                                    badges only, never a clickable button — even for the
                                    "most popular" plan, the CTA stays `primary` (teal) like every
                                    other action button. */}
                                <Button
                                    asChild
                                    className="w-full transition-all duration-300 hover:scale-[1.03] hover:shadow-glow"
                                    variant={isPopular ? 'default' : 'outline'}
                                >
                                    <Link href={register()}>{copy.cta}</Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
