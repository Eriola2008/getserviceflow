import { Form, Head, usePage } from '@inertiajs/react';
import { CheckCircle2, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import SubscriptionPlanSelectionController from '@/actions/App/Http/Controllers/SubscriptionPlanSelectionController';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type { SubscriptionPlanId } from '@/types/billing';

type Props = {
    pendingOrganizationName: string;
    eligibleForTrial: boolean;
};

export default function ChoosePlan({
    pendingOrganizationName,
    eligibleForTrial,
}: Props) {
    const { subscriptionPlans, subscriptionTrialDays } = usePage().props;
    const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanId | null>(
        null,
    );

    return (
        <>
            <Head title="Choose your plan" />

            <div className="flex flex-col gap-6">
                {eligibleForTrial ? (
                    <p className="flex items-start gap-2 rounded-md border border-dashed border-info/30 bg-info/5 p-3 text-sm text-muted-foreground">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-info" />
                        "{pendingOrganizationName}" gets a{' '}
                        {subscriptionTrialDays}-day free trial on the plan you
                        pick below — no card required. You'll only be charged
                        for this plan once the trial ends.
                    </p>
                ) : (
                    <p className="flex items-start gap-2 rounded-md border border-dashed border-destructive/30 bg-destructive/5 p-3 text-sm text-muted-foreground">
                        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                        You've already used your free trial on a previous
                        organization, so this one won't get a second one. Pick a
                        plan below — you'll be asked to pay for it on the
                        Billing page before you can start creating jobs.
                    </p>
                )}

                <Form
                    {...SubscriptionPlanSelectionController.store.form()}
                    className="flex flex-col gap-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <input
                                type="hidden"
                                name="plan"
                                value={selectedPlan ?? ''}
                            />

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                {subscriptionPlans.map((plan) => {
                                    const isSelected = selectedPlan === plan.id;

                                    return (
                                        <Card
                                            key={plan.id}
                                            role="button"
                                            tabIndex={0}
                                            onClick={() =>
                                                setSelectedPlan(plan.id)
                                            }
                                            onKeyDown={(event) => {
                                                if (
                                                    event.key === 'Enter' ||
                                                    event.key === ' '
                                                ) {
                                                    setSelectedPlan(plan.id);
                                                }
                                            }}
                                            data-test={`choose-plan-${plan.id}`}
                                            className={cn(
                                                'relative cursor-pointer transition-colors',
                                                isSelected
                                                    ? 'border-primary ring-2 ring-primary'
                                                    : 'border-border/70 hover:border-primary/50',
                                            )}
                                        >
                                            {plan.is_most_popular && (
                                                <Badge
                                                    variant="success"
                                                    className="absolute -top-3 left-1/2 -translate-x-1/2 shadow-sm"
                                                >
                                                    Most popular
                                                </Badge>
                                            )}

                                            <CardHeader>
                                                <CardTitle className="flex items-center justify-between text-base">
                                                    {plan.label}
                                                    {isSelected && (
                                                        <CheckCircle2 className="size-5 text-primary" />
                                                    )}
                                                </CardTitle>
                                            </CardHeader>

                                            <CardContent className="flex flex-col gap-2">
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-2xl font-semibold tracking-tight">
                                                        $
                                                        {plan.monthly_price_usd}
                                                    </span>
                                                    <span className="text-sm text-muted-foreground">
                                                        / month
                                                    </span>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    {plan.employee_limit ??
                                                        'Unlimited'}{' '}
                                                    team members
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {plan.appointments_per_month_limit ??
                                                        'Unlimited'}{' '}
                                                    jobs / month
                                                </p>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>

                            <InputError message={errors.plan} />

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={processing || !selectedPlan}
                                data-test="choose-plan-submit"
                            >
                                {processing && <Spinner />}
                                {eligibleForTrial
                                    ? `Start my ${subscriptionTrialDays}-day free trial`
                                    : 'Continue'}
                            </Button>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

ChoosePlan.layout = {
    title: 'Choose your plan',
    description: 'One last step before your dashboard',
};
