<?php

namespace App\Http\Controllers;

use App\Actions\Billing\GeneratePaddleCustomerPortalSession;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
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
 * et `webhook_secret` ne quittent jamais le serveur. Quand `client_side_token`/un des 3 `price_ids`
 * ne sont pas configurés, `paddle.ready` est `false` : la page affiche alors explicitement un
 * parcours « prêt à configurer », jamais un bouton Paddle non fonctionnel se faisant passer pour
 * actif.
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

        $priceIds = collect(SubscriptionPlan::cases())
            ->mapWithKeys(fn (SubscriptionPlan $plan) => [$plan->value => config("paddle.price_ids.{$plan->value}")]);

        return Inertia::render('billing/index', [
            'subscription' => [
                'status' => $subscription?->status->value ?? 'none',
                'plan' => $subscription?->plan?->value,
                'current_period_end' => $subscription?->current_period_end,
                'trial_ends_at' => $subscription?->trial_ends_at,
                'is_trialing' => $subscription?->isTrialing() ?? false,
                'is_trial_expired' => $subscription?->isTrialExpired() ?? false,
            ],
            'manageSubscriptionUrl' => $manageSubscriptionUrl,
            'paddle' => [
                'ready' => config('paddle.client_side_token') !== null && $priceIds->doesntContain(null),
                'client_side_token' => config('paddle.client_side_token'),
                'price_ids' => $priceIds,
                'sandbox' => (bool) config('paddle.sandbox'),
            ],
        ]);
    }
}
