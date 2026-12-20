<?php

namespace App\Console\Commands;

use App\Enums\SubscriptionStatus;
use App\Models\Subscription;
use App\Notifications\TrialEndingReminderNotification;
use Illuminate\Console\Command;

/**
 * Mission de finalisation : rappel à 9h, heure LOCALE de l'organisation, la veille de la fin de
 * l'essai gratuit de 14 jours (jour 13). Une organisation à Lagos et une à Houston ne doivent
 * jamais recevoir ce rappel à la même heure UTC — la commande est donc planifiée toutes les heures
 * (`routes/console.php`), et chaque organisation n'est réellement notifiée que lorsque l'heure
 * locale calculée depuis son fuseau (`organizations.timezone`, jamais celui du serveur) tombe sur
 * 9h, ce qui ne se produit qu'une fois par jour et par organisation. `trial_reminder_sent_at`
 * protège contre un double envoi si la commande est relancée manuellement dans la même fenêtre.
 */
class SendTrialEndingReminders extends Command
{
    private const TARGET_LOCAL_HOUR = 9;

    protected $signature = 'subscriptions:send-trial-reminders';

    protected $description = 'Envoie, à 9h heure locale de chaque organisation, un rappel par e-mail aux essais gratuits se terminant demain.';

    public function handle(): int
    {
        // Fenêtre large côté requête (le fuseau exact n'est pas filtrable en SQL ici) : le filtre
        // précis « 9h locale la veille de l'expiration » est appliqué en PHP juste après, organisation
        // par organisation.
        $candidates = Subscription::query()
            ->where('status', SubscriptionStatus::Trialing)
            ->whereNull('trial_reminder_sent_at')
            ->whereBetween('trial_ends_at', [now()->subDay(), now()->addDays(2)])
            ->with('organization')
            ->get();

        $sent = 0;

        foreach ($candidates as $subscription) {
            $organization = $subscription->organization;

            if ($organization === null || $subscription->trial_ends_at === null) {
                continue;
            }

            $localNow = now()->timezone($organization->timezone);
            $localTrialEndsAt = $subscription->trial_ends_at->copy()->timezone($organization->timezone);

            $isDayBeforeExpiry = $localNow->toDateString() === $localTrialEndsAt->copy()->subDay()->toDateString();

            if (! $isDayBeforeExpiry || $localNow->hour !== self::TARGET_LOCAL_HOUR) {
                continue;
            }

            $organization->notifyOwners(new TrialEndingReminderNotification($organization));
            $subscription->update(['trial_reminder_sent_at' => now()]);
            $sent++;
        }

        $this->info("{$sent} rappel(s) d'essai envoyé(s).");

        return self::SUCCESS;
    }
}
