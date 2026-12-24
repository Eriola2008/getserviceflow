<?php

namespace App\Http\Controllers;

use App\Actions\Billing\ApplyPaddleRenewalTransaction;
use App\Actions\Billing\FetchPaddleTransaction;
use App\Actions\Billing\GeneratePaddleCustomerPortalSession;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\OrganizationMember;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Même restriction que `OrganizationController` (`manage-organization`, owner uniquement) :
 * l'abonnement SaaS de l'organisation est une décision de propriétaire, jamais manager/employee.
 *
 * Expose uniquement `client_side_token` (identifiant public Paddle, jamais un secret) — `api_key`
 * et `webhook_secret` ne quittent jamais le serveur. Quand `client_side_token`/un des 9 prix de
 * renouvellement (3 formules x 1/3/6 mois) ne sont pas TOUS configurés, `paddle.ready` est
 * `false` : la page affiche alors explicitement un parcours « prêt à configurer », jamais un
 * bouton Paddle non fonctionnel se faisant passer pour actif.
 */
class BillingController extends Controller
{
    public function index(Request $request, GeneratePaddleCustomerPortalSession $generatePortalSession): Response
    {
        abort_unless(Gate::allows('manage-organization'), 403);

        $organization = $request->user()->activeOrganization();

        abort_if($organization === null, 403);

        $subscription = Subscription::where('organization_id', $organization->id)->first();

        // Le portail client ne sert jamais à démarrer un abonnement (seul `usePaddleCheckout` le
        // fait) : uniquement proposé une fois `none`/`trialing` dépassé, pour gérer un abonnement
        // existant (moyen de paiement, annulation) — jamais affiché tant qu'aucun paiement n'a été
        // confirmé par Paddle.
        $manageSubscriptionUrl = $subscription !== null
            && ! in_array($subscription->status, [SubscriptionStatus::None, SubscriptionStatus::Trialing], true)
            ? $generatePortalSession->handle($subscription)
            : null;

        // Correction explicite (limites d'employés par formule) : la page Billing permet
        // désormais de changer de formule (upgrade OU downgrade), pas seulement de renouveler
        // celle déjà choisie — les 9 `price_id` (3 formules x 1/3/6 mois) sont donc TOUS exposés,
        // jamais seulement ceux de la formule actuelle. Le changement réel de formule ne devient
        // effectif qu'une fois le paiement confirmé par le webhook (`RenewSubscription` ->
        // `SyncEmployeeAccessWithPlanLimit`), jamais sur la seule ouverture du checkout ici.
        $renewalPriceIds = collect(SubscriptionPlan::cases())->mapWithKeys(
            fn (SubscriptionPlan $plan) => [
                $plan->value => collect([1, 3, 6])->mapWithKeys(fn (int $months) => [
                    (string) $months => config("paddle.renewal_price_ids.{$plan->value}.{$months}"),
                ]),
            ],
        );

        return Inertia::render('billing/index', [
            'subscription' => [
                'status' => $subscription?->status->value ?? 'none',
                'plan' => $subscription?->plan?->value,
                'current_period_start' => $subscription?->current_period_start,
                'current_period_end' => $subscription?->current_period_end,
                'trial_ends_at' => $subscription?->trial_ends_at,
                'is_trialing' => $subscription?->isTrialing() ?? false,
                'is_trial_expired' => $subscription?->isTrialExpired() ?? false,
                // Positif = jours restants, négatif = jours de retard, `null` = aucune échéance
                // connue — voir `Subscription::daysRemainingInPeriod()`, jamais recalculé ici.
                'days_remaining' => $subscription?->daysRemainingInPeriod(),
                // "Afficher TOUJOURS" (demande explicite, 2026-12-24) : variantes qui retombent
                // sur les dates d'essai tant qu'aucun paiement réel n'a eu lieu — jamais les
                // champs ci-dessus, qui pilotent les rappels d'expiration réels.
                'display_period_start' => $subscription?->displayPeriodStart(),
                'display_period_end' => $subscription?->displayPeriodEnd(),
                'display_days_remaining' => $subscription?->displayDaysRemaining(),
            ],
            'manageSubscriptionUrl' => $manageSubscriptionUrl,
            // Nombre de membres actifs AUJOURD'HUI (même comptage que `SubscriptionLimits`,
            // jamais un second calcul qui pourrait diverger) — permet au front d'avertir avant
            // même d'ouvrir le checkout qu'une formule plus petite bloquerait des employés,
            // sans jamais remplacer la vérification serveur réelle appliquée au paiement.
            'employeesActiveCount' => OrganizationMember::query()
                ->where('organization_id', $organization->id)
                ->where('status', 'active')
                ->count(),
            'paddle' => [
                'ready' => config('paddle.client_side_token') !== null
                    && $renewalPriceIds->every(fn ($durations) => $durations->doesntContain(null)),
                'client_side_token' => config('paddle.client_side_token'),
                'renewal_price_ids' => $renewalPriceIds,
                'sandbox' => (bool) config('paddle.sandbox'),
                'success_url' => route('billing.success'),
            ],
        ]);
    }

    /**
     * Page affichée après la redirection Paddle (`settings.successUrl` du checkout overlay).
     * Le webhook (`PaddleWebhookController` -> `ProcessPaddleWebhookEvent`) reste le chemin
     * principal/de production — mais Paddle ne peut livrer AUCUN webhook vers `127.0.0.1` en
     * développement local, laissant la page Billing bloquée sur "Subscribe" après un paiement
     * sandbox pourtant réussi. Ici, dès que Paddle.js redirige avec `?_ptxn=txn_...` (ajouté
     * automatiquement à la fermeture de l'overlay), on vérifie la transaction DIRECTEMENT auprès
     * de l'API Paddle (`FetchPaddleTransaction`, avec notre `api_key` secrète) — jamais une
     * confiance dans le seul retour client, qui pourrait être fabriqué. Idempotent par
     * transaction (`ApplyPaddleRenewalTransaction`) : si le webhook arrive malgré tout plus tard
     * (production), la seconde application est un no-op, jamais un double renouvellement.
     *
     * `verified: false` (transaction absente, pas encore `completed`, ou appartenant à une autre
     * organisation) retombe sur le message prudent habituel — jamais "actif" sans confirmation
     * Paddle réelle.
     */
    public function success(
        Request $request,
        FetchPaddleTransaction $fetchTransaction,
        ApplyPaddleRenewalTransaction $applyRenewalTransaction,
    ): Response {
        abort_unless(Gate::allows('manage-organization'), 403);

        $organization = $request->user()->activeOrganization();

        abort_if($organization === null, 403);

        $transactionId = $request->query('_ptxn');
        $verified = false;
        $plan = null;

        if (is_string($transactionId) && $transactionId !== '') {
            $data = $fetchTransaction->handle($transactionId);

            // Sécurité : une transaction Paddle authentique mais appartenant à une AUTRE
            // organisation ne doit jamais activer celle de l'utilisateur courant (un visiteur
            // pourrait coller l'URL `_ptxn=...` de quelqu'un d'autre) — seule une correspondance
            // exacte avec l'organisation active compte comme vérifiée.
            $belongsToThisOrganization = $data !== null
                && (int) ($data['custom_data']['organization_id'] ?? 0) === $organization->id;

            if ($belongsToThisOrganization && ($data['status'] ?? null) === 'completed') {
                $verified = $applyRenewalTransaction->handle($data);

                if ($verified) {
                    $plan = Subscription::where('organization_id', $organization->id)->value('plan');
                }
            }
        }

        return Inertia::render('billing/success', [
            'verified' => $verified,
            'plan' => $plan?->value,
        ]);
    }
}
