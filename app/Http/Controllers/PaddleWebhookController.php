<?php

namespace App\Http\Controllers;

use App\Actions\Billing\ProcessPaddleWebhookEvent;
use App\Actions\Billing\VerifyPaddleWebhookSignature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Point d'entrée serveur-à-serveur (Paddle -> ServiceFlow), jamais une page visitée par un
 * utilisateur : aucun middleware `auth`/`tenant`, exempté CSRF (`bootstrap/app.php`, Paddle
 * n'envoie jamais de jeton CSRF Laravel). Sécurité obligatoire (mission Paddle) : signature
 * systématiquement vérifiée sur le corps BRUT avant tout traitement ; aucune activation
 * d'abonnement sur la seule réception de cette requête sans signature valide.
 */
class PaddleWebhookController extends Controller
{
    public function handle(Request $request, VerifyPaddleWebhookSignature $verify, ProcessPaddleWebhookEvent $process): JsonResponse
    {
        $webhookSecret = (string) config('paddle.webhook_secret');

        $isValid = $webhookSecret !== '' && $verify->handle(
            $request->getContent(),
            $request->header('Paddle-Signature'),
            $webhookSecret,
        );

        if (! $isValid) {
            return response()->json(['message' => 'Invalid signature.'], 401);
        }

        $payload = json_decode($request->getContent(), true);

        if (! is_array($payload)) {
            return response()->json(['message' => 'Invalid payload.'], 400);
        }

        $process->handle($payload);

        return response()->json(['received' => true]);
    }
}
