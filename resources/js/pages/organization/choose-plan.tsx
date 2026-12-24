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

export default function ChoosePlan({ pendingOrganizationName, eligibleForTrial }: Props) {
    const { subscriptionPlans, subscriptionTrialDays } = usePage().props;
    const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanId | null>(null);

    return (
        <>
            <Head title="Choisissez votre offre" />

            <div className="flex flex-col gap-6">
                {eligibleForTrial ? (
                    <p className="flex items-start gap-2 rounded-md border border-dashed border-info/30 bg-info/5 p-3 text-sm text-muted-foreground">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-info" />
                        « {pendingOrganizationName} » bénéficie de {subscriptionTrialDays} jours d'essai
                        gratuit sur l'offre choisie ci-dessous — aucune carte requise. Vous ne serez
                        facturé qu'une fois l'essai terminé.
                    </p>
                ) : (
                    <p className="flex items-start gap-2 rounded-md border border-dashed border-destructive/30 bg-destructive/5 p-3 text-sm text-muted-foreground">
                        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                        Vous avez déjà utilisé votre essai gratuit sur une précédente organisation,
                        celle-ci n'en bénéficiera donc pas. Choisissez une offre ci-dessous — un
                        paiement vous sera demandé sur la page Facturation avant de pouvoir créer des
                        missions.
                    </p>
                )}

                <Form
                    {...SubscriptionPlanSelectionController.store.form()}
                    className="flex flex-col gap-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <input type="hidden" name="plan" value={selectedPlan ?? ''} />

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                {subscriptionPlans.map((plan) => {
                                    const isSelected = selectedPlan === plan.id;

                                    return (
                                        <Card
                                            key={plan.id}
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => setSelectedPlan(plan.id)}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Enter' || event.key === ' ') {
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
                                                    Le plus populaire
                                                </Badge>
                                            )}

                                            <CardHeader>
                                                <CardTitle className="flex items-center justify-between text-base">
                                                    {plan.label}
                                                    {isSelected && <CheckCircle2 className="size-5 text-primary" />}
                                                </CardTitle>
                                            </CardHeader>

                                            <CardContent className="flex flex-col gap-2">
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-2xl font-semibold tracking-tight">
                                                        ${plan.monthly_price_usd}
                                                    </span>
                                                    <span className="text-sm text-muted-foreground">/ mois</span>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    {plan.employee_limit ?? 'Illimité'} membres de l'équipe
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {plan.appointments_per_month_limit ?? 'Illimité'} missions / mois
                                                </p>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>

                            <InputError message={errors.plan} />

                            <Button type="submit" className="w-full" disabled={processing || !selectedPlan} data-test="choose-plan-submit">
                                {processing && <Spinner />}
                                {eligibleForTrial ? `Démarrer mon essai gratuit de ${subscriptionTrialDays} jours` : 'Continuer'}
                            </Button>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

ChoosePlan.layout = {
    title: 'Choisissez votre offre',
    description: 'Une dernière étape avant votre tableau de bord',
};
