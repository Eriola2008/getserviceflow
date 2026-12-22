<?php

namespace App\Actions\Billing;

use App\Actions\Subscriptions\LockTrialForActiveOwners;
use App\Actions\Subscriptions\SyncEmployeeAccessWithPlanLimit;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Organization;
use App\Models\Subscription;
use App\Notifications\SubscriptionActivatedNotification;
use App\Notifications\SubscriptionCanceledNotification;
use App\Notifications\SubscriptionPaymentFailedNotification;
use Illuminate\Support\Facades\DB;

/**
 * N'est JAMAIS appelée sans signature déjà vérifiée (`VerifyPaddleWebhookSignature`,
 * `PaddleWebhookController`) — l'activation d'un abonnement ne doit jamais reposer sur la seule
 * réception d'une requête, authentique ou non. L'organisation est retrouvée via
 * `data.custom_data.organization_id`, fixé par le frontend à l'ouverture du checkout
 * (`Paddle.Checkout.open({ customData: { organization_id } })`) — jamais via `customer_id` seul,
 * qui ne serait connu qu'après un premier paiement réussi.
 *
 * @param  array<string, mixed>  $payload
 */
class ProcessPaddleWebhookEvent
{
    private const STATUS_MAP = [
        'active' => SubscriptionStatus::Active,
        'trialing' => SubscriptionStatus::Active,
        'past_due' => SubscriptionStatus::PastDue,
        'paused' => SubscriptionStatus::Paused,
        'canceled' => SubscriptionStatus::Canceled,
    ];

    public function __construct(
        private readonly LockTrialForActiveOwners $lockTrialForActiveOwners,
        private readonly ApplyPaddleRenewalTransaction $applyRenewalTransaction,
        private readonly SyncEmployeeAccessWithPlanLimit $syncEmployeeAccess,
    ) {}

    public function handle(array $payload): void
    {
        $eventId = $payload['event_id'] ?? null;
        $eventType = $payload['event_type'] ?? null;

        if ($eventId === null || $eventType === null) {
            return;
        }

        DB::transaction(function () use ($eventId, $eventType, $payload) {
            // Prévient le traitement multiple d'un même événement (livraisons dupliquées
            // documentées par Paddle) : verrou implicite via la contrainte unique — une seconde
            // insertion pour le même `paddle_event_id` échoue, on l'intercepte silencieusement.
            $inserted = DB::table('paddle_webhook_events')->insertOrIgnore([
                'paddle_event_id' => $eventId,
                'event_type' => $eventType,
                'processed_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if ($inserted === 0) {
                return; // déjà traité
            }

            // Correction explicite (audit permissions, Partie 2.3) : `transaction.completed`
            // couvre les abonnements successifs à durée choisie (paiement ponctuel, jamais
            // récurrent). Appliquée par `ApplyPaddleRenewalTransaction`, partagée avec
            // `BillingController::success()` (vérification directe via l'API Paddle, utile en
            // local où aucun webhook ne peut être livré vers `127.0.0.1`) — idempotente par
            // transaction, donc sans risque que les deux chemins traitent deux fois le même
            // paiement. Totalement distinct du chemin `subscription.*` historique ci-dessous
            // (abonnement Paddle récurrent classique, incompatible avec la règle d'ancrage de
            // date de `RenewSubscription`).
            if ($eventType === 'transaction.completed') {
                $this->applyRenewalTransaction->handle($payload['data'] ?? []);

                return;
            }

            if (! str_starts_with($eventType, 'subscription.')) {
                return;
            }

            $data = $payload['data'] ?? [];
            $organizationId = $data['custom_data']['organization_id'] ?? null;
            $paddleStatus = $data['status'] ?? null;

            if ($organizationId === null || $paddleStatus === null || ! isset(self::STATUS_MAP[$paddleStatus])) {
                return;
            }

            // `custom_data` est fixé côté client avant la signature Paddle — authentique une
            // fois le webhook vérifié, mais jamais garanti référentiellement valide (organisation
            // supprimée entre-temps, ou valeur invalide). Ignoré silencieusement plutôt que de
            // laisser la contrainte FK remonter une erreur serveur brute.
            if (! Organization::withTrashed()->whereKey($organizationId)->exists()) {
                return;
            }

            $priceId = $data['items'][0]['price']['id'] ?? null;
            $newStatus = self::STATUS_MAP[$paddleStatus];
            // `Illuminate\Database\Eloquent\Builder::value()` applique les casts du modèle (donc
            // renvoie déjà l'enum `SubscriptionStatus`, jamais la chaîne brute) — vérifié
            // empiriquement, à ne pas comparer à `$newStatus->value` (toujours `!==`, un enum
            // n'étant jamais strictement égal à une chaîne).
            $previousStatus = Subscription::where('organization_id', (int) $organizationId)->value('status');

            $subscription = Subscription::updateOrCreate(
                ['organization_id' => (int) $organizationId],
                [
                    'paddle_subscription_id' => $data['id'] ?? null,
                    'paddle_customer_id' => $data['customer_id'] ?? null,
                    'status' => $newStatus,
                    // `plan` dérivé du `price_id` réellement souscrit auprès de Paddle (jamais de
                    // celui demandé par le frontend) — `null` si ce `price_id` ne correspond à
                    // aucune formule connue de `config('paddle.price_ids')` (configuration absente
                    // ou désynchronisée), plutôt que de deviner.
                    'plan' => $this->planForPriceId($priceId),
                    'price_id' => $priceId,
                    'current_period_start' => $data['current_billing_period']['starts_at'] ?? null,
                    'current_period_end' => $data['current_billing_period']['ends_at'] ?? null,
                    // Nouvelle période Paddle (chemin historique, voir le commentaire de classe) :
                    // mêmes rappels d'expiration à réarmer que dans `RenewSubscription`, jamais
                    // ceux déjà envoyés pour la période précédente.
                    'expiry_reminder_3d_sent_at' => null,
                    'expiry_reminder_1d_sent_at' => null,
                    'expiry_reminder_0d_sent_at' => null,
                ],
            );

            // Notifie uniquement sur un réel CHANGEMENT de statut (jamais à chaque livraison
            // Paddle du même statut) — mission de finalisation, Partie 4 (audit des
            // notifications) : paiement échoué et annulation sont les deux événements explicitement
            // requis au-delà du rappel d'essai (`SendTrialEndingReminders`).
            if ($previousStatus !== $newStatus && $newStatus === SubscriptionStatus::Active) {
                $this->lockTrialForActiveOwners->handle($subscription);
            }

            // Chemin historique (voir le commentaire de classe de `RenewSubscription`, jamais
            // emprunté par la page Billing actuelle) : synchronisé par défense en profondeur
            // uniquement quand le `price_id` a pu être résolu en formule connue — `plan` reste
            // `null` sinon (configuration absente), auquel cas il n'y a rien de fiable à appliquer.
            if ($subscription->plan !== null && $subscription->organization !== null) {
                $this->syncEmployeeAccess->handle($subscription->organization, $subscription->plan->employeeLimit());
            }

            if ($previousStatus !== $newStatus && $subscription->organization !== null) {
                match ($newStatus) {
                    // Couvre à la fois la confirmation du premier paiement et une réactivation
                    // après past_due/paused/canceled (audit emails, Partie H) — un seul message
                    // reste correct dans les deux cas, pas besoin de les distinguer.
                    SubscriptionStatus::Active => $subscription->organization->notifyOwners(
                        new SubscriptionActivatedNotification($subscription->organization),
                    ),
                    SubscriptionStatus::PastDue => $subscription->organization->notifyOwners(
                        new SubscriptionPaymentFailedNotification($subscription->organization),
                    ),
                    SubscriptionStatus::Canceled => $subscription->organization->notifyOwners(
                        new SubscriptionCanceledNotification($subscription->organization),
                    ),
                    default => null,
                };
            }
        });
    }

    private function planForPriceId(?string $priceId): ?SubscriptionPlan
    {
        if ($priceId === null) {
            return null;
        }

        foreach (SubscriptionPlan::cases() as $plan) {
            if (config("paddle.price_ids.{$plan->value}") === $priceId) {
                return $plan;
            }
        }

        return null;
    }
}
