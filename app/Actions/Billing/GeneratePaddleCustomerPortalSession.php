<?php

namespace App\Actions\Billing;

use App\Models\Subscription;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Mission Paddle (autorisation explicite, préparation pré-Phase 10) : Paddle Billing expose une
 * API "customer portal sessions" permettant à un client existant de gérer son moyen de paiement
 * ou d'annuler sans jamais exposer `api_key` au navigateur (contrairement à `client_side_token`,
 * qui ne sert qu'au Checkout). Appelée uniquement quand un `paddle_customer_id` existe déjà
 * (c'est-à-dire après un premier paiement confirmé par webhook) — jamais pour démarrer un
 * abonnement, qui reste exclusivement le rôle de `usePaddleCheckout`/Paddle.js.
 *
 * Échoue silencieusement (retourne `null`, journalise un warning) plutôt que de faire planter la
 * page de facturation : un compte Paddle réel, correctement configuré, n'a jamais été validé
 * depuis cet environnement de développement (aucun `api_key` réel disponible ici).
 */
class GeneratePaddleCustomerPortalSession
{
    public function handle(Subscription $subscription): ?string
    {
        $apiKey = (string) config('paddle.api_key');

        if ($apiKey === '' || $subscription->paddle_customer_id === null) {
            return null;
        }

        $baseUrl = config('paddle.sandbox')
            ? 'https://sandbox-api.paddle.com'
            : 'https://api.paddle.com';

        try {
            $response = Http::withToken($apiKey)
                ->timeout(5)
                ->post("{$baseUrl}/customers/{$subscription->paddle_customer_id}/portal-sessions", [
                    'subscription_ids' => array_values(array_filter([$subscription->paddle_subscription_id])),
                ]);

            if (! $response->successful()) {
                Log::warning('Paddle customer portal session request failed.', [
                    'status' => $response->status(),
                    'organization_id' => $subscription->organization_id,
                ]);

                return null;
            }

            return $response->json('data.urls.general.overview');
        } catch (\Throwable $exception) {
            Log::warning('Paddle customer portal session request threw an exception.', [
                'organization_id' => $subscription->organization_id,
                'message' => $exception->getMessage(),
            ]);

            return null;
        }
    }
}
