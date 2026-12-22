<?php

namespace App\Console\Commands;

use App\Enums\SubscriptionStatus;
use App\Models\Subscription;
use App\Notifications\SubscriptionExpiringNotification;
use Illuminate\Console\Command;

/**
 * Correction explicite (demande du porteur du projet, 2026-12-23) : 3 rappels à 9h HEURE LOCALE
 * de l'organisation — J-3, J-1 et le jour même de la fin de la période PAYÉE en cours
 * (`current_period_end`), jamais confondu avec `SendTrialEndingReminders` (essai gratuit, un seul
 * rappel). Même stratégie de comparaison de dates (chaînes `toDateString()`, jamais un diff
 * numérique signé ambigu) que cette commande sœur. `expiry_reminder_{3,1,0}d_sent_at` protège
 * contre un double envoi si la commande est relancée manuellement dans la même fenêtre, et sont
 * réarmés à chaque nouveau paiement (`RenewSubscription`) pour que la PROCHAINE échéance
 * déclenche de nouveau ses propres rappels.
 */
class SendSubscriptionExpirationReminders extends Command
{
    private const TARGET_LOCAL_HOUR = 9;

    protected $signature = 'subscriptions:send-expiration-reminders';

    protected $description = 'Sends 3/1/0-day expiration reminders, at 9am local time for each organization, for subscriptions nearing the end of their paid period.';

    public function handle(): int
    {
        // Fenêtre large côté requête (le fuseau exact n'est pas filtrable en SQL ici, même
        // raisonnement que SendTrialEndingReminders) : le filtre précis « 9h locale au bon jour »
        // est appliqué en PHP juste après, organisation par organisation.
        $candidates = Subscription::query()
            ->where('status', SubscriptionStatus::Active)
            ->whereNotNull('current_period_end')
            ->where(function ($query) {
                $query->whereNull('expiry_reminder_3d_sent_at')
                    ->orWhereNull('expiry_reminder_1d_sent_at')
                    ->orWhereNull('expiry_reminder_0d_sent_at');
            })
            ->whereBetween('current_period_end', [now()->subDays(2), now()->addDays(5)])
            ->with('organization')
            ->get();

        $sent = 0;

        foreach ($candidates as $subscription) {
            $organization = $subscription->organization;

            if ($organization === null) {
                continue;
            }

            $localNow = now()->timezone($organization->timezone);
            $localEnd = $subscription->current_period_end->copy()->timezone($organization->timezone);

            if ($localNow->hour !== self::TARGET_LOCAL_HOUR) {
                continue;
            }

            foreach ([3, 1, 0] as $daysRemaining) {
                $column = "expiry_reminder_{$daysRemaining}d_sent_at";

                if ($subscription->{$column} !== null) {
                    continue;
                }

                $isTargetDay = $localNow->toDateString() === $localEnd->copy()->subDays($daysRemaining)->toDateString();

                if (! $isTargetDay) {
                    continue;
                }

                $organization->notifyOwners(new SubscriptionExpiringNotification($organization, $daysRemaining));
                $subscription->update([$column => now()]);
                $sent++;

                // Un seul seuil peut correspondre au jour courant — inutile de tester les autres.
                break;
            }
        }

        $this->info("{$sent} subscription expiration reminder(s) sent.");

        return self::SUCCESS;
    }
}
