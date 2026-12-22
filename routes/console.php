<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('organizations:expire-invitations')->daily();
Schedule::command('appointments:generate')->daily();
// Horaire, jamais quotidien : le rappel doit tomber à 9h heure LOCALE de chaque organisation, pas
// à une heure UTC fixe — voir SendTrialEndingReminders pour le filtre précis par fuseau.
Schedule::command('subscriptions:send-trial-reminders')->hourly();
Schedule::command('subscriptions:send-expiration-reminders')->hourly();
