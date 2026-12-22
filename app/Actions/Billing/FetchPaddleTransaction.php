<?php

namespace App\Actions\Billing;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Vérification directe serveur-à-serveur d'une transaction Paddle (`GET /transactions/{id}`),
 * jamais une confiance aveugle dans le retour de checkout côté client : Paddle.js redirige vers
 * `successUrl` avec `?_ptxn=txn_...` dès que l'overlay se ferme, mais cette redirection est
 * déclenchée par le NAVIGATEUR — un visiteur pourrait fabriquer cette URL sans avoir payé.
 * Utilisée par `BillingController::success()` pour confirmer immédiatement un paiement (utile en
 * local, où Paddle ne peut livrer aucun webhook vers `127.0.0.1`) : seule une réponse Paddle
 * authentique, obtenue avec notre propre `api_key` secrète, fait foi.
 */
class FetchPaddleTransaction
{
    /**
     * @return array<string, mixed>|null `null` si la transaction n'existe pas, si `api_key`
     *                                   n'est pas configurée, ou si Paddle est injoignable —
     *                                   jamais une exception : l'appelant retombe alors sur le
     *                                   message d'activation prudent habituel (webhook à venir).
     */
    public function handle(string $transactionId): ?array
    {
        $apiKey = (string) config('paddle.api_key');

        if ($apiKey === '') {
            return null;
        }

        $baseUrl = config('paddle.sandbox')
            ? 'https://sandbox-api.paddle.com'
            : 'https://api.paddle.com';

        try {
            $response = Http::withToken($apiKey)
                ->timeout(5)
                ->get("{$baseUrl}/transactions/{$transactionId}");

            if (! $response->successful()) {
                Log::warning('Paddle transaction lookup failed.', [
                    'status' => $response->status(),
                    'transaction_id' => $transactionId,
                ]);

                return null;
            }

            return $response->json('data');
        } catch (\Throwable $exception) {
            Log::warning('Paddle transaction lookup threw an exception.', [
                'transaction_id' => $transactionId,
                'message' => $exception->getMessage(),
            ]);

            return null;
        }
    }
}
