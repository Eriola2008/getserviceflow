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
    none: 'Aucun abonnement actif',
    trialing: 'Essai gratuit',
    active: 'Actif',
    past_due: 'Paiement en retard',
    paused: 'En pause',
    canceled: 'Annulé',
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
    function totalPriceFor(plan: SubscriptionPlanDefinition, forMonths: RenewalDurationMonths): number {
        return plan.renewal_prices_usd[String(forMonths)];
    }

    function priceIdFor(plan: SubscriptionPlanDefinition, forMonths: RenewalDurationMonths): string | null {
        return paddle.renewal_price_ids[plan.id]?.[String(forMonths)] ?? null;
    }

    function startCheckout(plan: SubscriptionPlanDefinition, forMonths: RenewalDurationMonths) {
        const priceId = priceIdFor(plan, forMonths);

        if (!priceId || !organization) {
            return;
        }

        openCheckout(priceId, { organization_id: organization.id }, paddle.success_url);
    }

    // Correction explicite (limites d'employés par formule) : un changement de formule — pas
    // seulement un renouvellement de la même — se décide désormais ici. Une rétrogradation qui
    // dépasserait la limite d'employés de la cible n'ouvre jamais le checkout directement : elle
    // ouvre d'abord un avertissement (voir le Dialog plus bas). L'application réelle (suspendre
    // les employés en trop) reste exclusivement côté serveur, au moment du paiement confirmé par
    // webhook (`SyncEmployeeAccessWithPlanLimit`) — ce avertissement est une aide, jamais la seule
    // protection.
    function handlePlanButtonClick(plan: SubscriptionPlanDefinition, forMonths: RenewalDurationMonths) {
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
            return 'Prolonger mon abonnement';
        }

        return subscription.plan ? 'Passer à cette offre' : 'Choisir cette offre';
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
        active: 'Actif',
        expiring_soon: 'Expire bientôt',
        expired: 'Expiré',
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
                  (new Date(subscription.trial_ends_at).getTime() - Date.now()) /
                      (1000 * 60 * 60 * 24),
              ),
          )
        : null;

    return (
        <>
            <Head title="Facturation" />

            <div className="max-w-5xl space-y-6">
                <Heading
                    title="Facturation"
                    description="Votre abonnement ServiceFlow"
                />

                <Card>
                    <CardHeader>
                        <CardTitle>Offre ServiceFlow</CardTitle>
                        <CardDescription>
                            Toutes les offres sont facturées par Paddle, notre
                            prestataire de paiement et revendeur officiel. La
                            conversion de devise et le calcul des taxes sont
                            entièrement gérés par Paddle.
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
                                <Badge variant="outline">Mode bac à sable</Badge>
                            )}
                            {periodDisplayStatus && (
                                <Badge variant={PERIOD_STATUS_VARIANTS[periodDisplayStatus]} data-test="billing-period-status">
                                    {PERIOD_STATUS_LABELS[periodDisplayStatus]}
                                </Badge>
                            )}
                        </div>

                        {/* Toujours affiché dès qu'une formule a été choisie (demande explicite,
                            2026-12-24) : `display_period_*` retombe sur les dates d'essai tant
                            qu'aucun paiement réel n'a eu lieu, jamais masqué pendant le trial
                            comme l'étaient `current_period_start`/`current_period_end` seuls. */}
                        {subscription.display_period_start && subscription.display_period_end && (
                            <dl
                                className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4"
                                data-test="billing-period-details"
                            >
                                <div>
                                    <dt className="text-muted-foreground">Date de début</dt>
                                    <dd className="font-medium">{formatOrgDate(subscription.display_period_start, timezone)}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">Date d'expiration</dt>
                                    <dd className="font-medium">{formatOrgDate(subscription.display_period_end, timezone)}</dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">Jours restants</dt>
                                    <dd className="font-medium">
                                        {subscription.display_days_remaining !== null
                                            ? Math.max(0, subscription.display_days_remaining)
                                            : '—'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground">Statut</dt>
                                    <dd className="font-medium">{periodDisplayStatus ? PERIOD_STATUS_LABELS[periodDisplayStatus] : STATUS_LABELS[subscription.status]}</dd>
                                </div>
                            </dl>
                        )}

                        {subscription.is_trialing && (
                            <p className="flex items-start gap-2 rounded-md border border-dashed border-info/30 bg-info/5 p-3 text-sm text-muted-foreground">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-info" />
                                Il vous reste {trialDaysLeft} jour{trialDaysLeft === 1 ? '' : 's'}{' '}
                                d'essai gratuit sur l'offre {currentPlan?.label ?? subscription.plan}.
                                Payez à tout moment ci-dessous pour conserver votre
                                offre — votre essai continue jusqu'à son terme ou
                                jusqu'à votre paiement.
                            </p>
                        )}

                        {subscription.is_trial_expired && (
                            <p className="flex items-start gap-2 rounded-md border border-dashed border-destructive/30 bg-destructive/5 p-3 text-sm text-muted-foreground">
                                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                                Votre essai gratuit est terminé. Payez ci-dessous
                                pour débloquer votre compte — vos clients, missions,
                                factures et toutes vos autres données sont en
                                sécurité et n'ont pas été supprimées.
                            </p>
                        )}

                        {subscription.status === 'active' && (
                            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                <CheckCircle2 className="size-4 text-success" />
                                Votre abonnement est actif. Merci d'utiliser
                                ServiceFlow. Vous pouvez payer à l'avance à tout
                                moment ci-dessous — vos jours restants ne sont
                                jamais perdus.
                            </p>
                        )}

                        {(subscription.status === 'past_due' || subscription.status === 'paused') && (
                            <p className="flex items-start gap-2 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                                Un problème est survenu avec votre dernier paiement.
                                Payez ci-dessous pour réactiver votre abonnement.
                            </p>
                        )}

                        {manageSubscriptionUrl && (
                            <ManageSubscriptionLink url={manageSubscriptionUrl} label="Gérer l'abonnement" />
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
                                    Vous serez redirigé vers le paiement sécurisé
                                    Paddle — nous ne voyons ni ne stockons jamais vos
                                    coordonnées bancaires, et tout changement d'offre
                                    n'est appliqué qu'une fois le paiement confirmé
                                    par Paddle. La facturation se renouvelle
                                    automatiquement tous les {months} mois au prix
                                    affiché jusqu'à annulation — vous pouvez gérer ou
                                    annuler à tout moment une fois votre abonnement
                                    actif.
                                </>
                            ) : (
                                'Comparez les 3 offres et choisissez celle qui vous convient — le paiement en ligne est en cours de mise en place et sera bientôt disponible.'
                            )}
                        </p>
                        <div className="flex gap-2">
                            {RENEWAL_DURATIONS.map((duration) => (
                                <Button
                                    key={duration}
                                    type="button"
                                    size="sm"
                                    variant={months === duration ? 'default' : 'outline'}
                                    onClick={() => setMonths(duration)}
                                    data-test={`billing-duration-${duration}`}
                                >
                                    {duration} mois
                                </Button>
                            ))}
                        </div>
                    </div>

                    {!paddle.ready && (
                        <p className="flex items-start gap-2 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                            Le paiement en ligne n'est pas encore configuré pour cet
                            environnement. Les tarifs ci-dessous sont exacts et
                            prêts — aucun paiement ne peut être démarré avant la
                            mise en place de Paddle.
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
                                        'animate-fade-in-up flex flex-col transition-transform duration-300 hover:-translate-y-1',
                                        isCurrentPlan
                                            ? 'border-primary ring-1 ring-primary'
                                            : plan.is_most_popular && 'border-success/40 shadow-md',
                                    )}
                                    style={{ animationDelay: `${index * 90}ms` }}
                                    data-test={`billing-plan-${plan.id}`}
                                >
                                    <CardHeader>
                                        <CardTitle className="flex items-center justify-between text-base">
                                            {plan.label}
                                            {isCurrentPlan ? (
                                                <Badge variant="success">Offre actuelle</Badge>
                                            ) : (
                                                plan.is_most_popular && <Badge variant="outline">Le plus populaire</Badge>
                                            )}
                                        </CardTitle>
                                        <CardDescription>
                                            {plan.employee_limit === null
                                                ? 'Employés illimités'
                                                : `Jusqu'à ${plan.employee_limit} employé${plan.employee_limit === 1 ? '' : 's'}`}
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
                                                    total / {months} mois
                                                </span>
                                            </div>
                                            {months !== 1 && (
                                                <p className="text-xs text-muted-foreground">
                                                    ({formatUsdPrice(perMonth)} / mois)
                                                </p>
                                            )}
                                        </div>

                                        <ul className="flex flex-1 flex-col gap-2 text-sm">
                                            {features.included.map((label) => (
                                                <li key={label} className="flex items-start gap-2">
                                                    <Check className="mt-0.5 size-4 shrink-0 text-success" />
                                                    <span className="text-foreground">{label}</span>
                                                </li>
                                            ))}
                                            {features.excluded.map((label) => (
                                                <li key={label} className="flex items-start gap-2 text-muted-foreground">
                                                    <X className="mt-0.5 size-4 shrink-0" />
                                                    <span>{label}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                    <CardFooter>
                                        <Button
                                            className="w-full transition-all duration-300 hover:scale-[1.03] hover:shadow-glow"
                                            variant={isCurrentPlan ? 'outline' : 'default'}
                                            onClick={() => handlePlanButtonClick(plan, months)}
                                            disabled={!paddle.ready || !isReady}
                                            data-test={`billing-choose-${plan.id}`}
                                        >
                                            <CreditCard />
                                            {paddle.ready ? buttonLabel(plan) : 'Paiement bientôt disponible'}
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
                            Vous avez {employeesActiveCount} employé{employeesActiveCount === 1 ? '' : 's'} actif{employeesActiveCount === 1 ? '' : 's'}
                        </DialogTitle>
                        <DialogDescription>
                            Pour passer à l'offre {pendingSwitch?.plan.label} à{' '}
                            {pendingSwitch && formatUsdPrice(totalPriceFor(pendingSwitch.plan, pendingSwitch.months))}{' '}
                            ({pendingSwitch?.months} mois), vous devez d'abord
                            retirer des employés pour n'en garder que{' '}
                            {pendingSwitch?.plan.employee_limit}, ou rester sur
                            votre offre actuelle.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="flex-col gap-2 sm:flex-col">
                        <div className="flex w-full flex-col gap-2 sm:flex-row">
                            <Button asChild variant="outline" className="flex-1">
                                <Link href={collaborators()}>Retirer des employés</Link>
                            </Button>
                            <Button
                                variant="default"
                                className="flex-1"
                                onClick={() => setPendingSwitch(null)}
                            >
                                Rester sur mon offre actuelle
                            </Button>
                        </div>
                        <button
                            type="button"
                            onClick={confirmForcedDowngrade}
                            className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
                            data-test="confirm-forced-downgrade"
                        >
                            Continuer quand même et rétrograder — les employés
                            au-delà de la nouvelle limite seront bloqués
                            jusqu'à une nouvelle mise à niveau
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

function ManageSubscriptionLink({
    url,
    label = "Gérer l'abonnement",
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
    breadcrumbs: [{ title: 'Facturation', href: billingIndex() }],
};
