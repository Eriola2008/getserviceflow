<?php

namespace App\Actions\Billing;

/**
 * Format officiel Paddle Billing : en-tête `Paddle-Signature: ts=<secondes unix>;h1=<hex>`,
 * `h1` étant un HMAC-SHA256 calculé sur la chaîne `"{ts}:{corps brut de la requête}"` avec le
 * secret du destinataire de webhook (`PADDLE_WEBHOOK_SECRET`, jamais celui de l'API). Le corps
 * BRUT (avant tout `json_decode`) est obligatoire : toute reformatage du JSON changerait la
 * signature attendue.
 *
 * Tolérance de 5 minutes sur `ts` : défense en profondeur contre la rejouabilité d'une requête
 * interceptée, au-delà de la seule authenticité de la signature elle-même.
 */
class VerifyPaddleWebhookSignature
{
    private const TOLERANCE_SECONDS = 300;

    public function handle(string $rawBody, ?string $signatureHeader, string $webhookSecret): bool
    {
        if ($signatureHeader === null || $webhookSecret === '') {
            return false;
        }

        $parts = [];

        foreach (explode(';', $signatureHeader) as $segment) {
            [$key, $value] = array_pad(explode('=', trim($segment), 2), 2, null);

            if ($key !== null && $value !== null) {
                $parts[$key][] = $value;
            }
        }

        $timestamp = $parts['ts'][0] ?? null;
        $signatures = $parts['h1'] ?? [];

        if ($timestamp === null || $signatures === [] || ! ctype_digit($timestamp)) {
            return false;
        }

        if (abs(time() - (int) $timestamp) > self::TOLERANCE_SECONDS) {
            return false;
        }

        $expected = hash_hmac('sha256', "{$timestamp}:{$rawBody}", $webhookSecret);

        foreach ($signatures as $signature) {
            if (hash_equals($expected, $signature)) {
                return true;
            }
        }

        return false;
    }
}
