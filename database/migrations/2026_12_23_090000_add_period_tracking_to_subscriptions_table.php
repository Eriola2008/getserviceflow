<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Correction explicite (demande du porteur du projet, 2026-12-23) : "jamais de bouton
     * Renouveler qui recompte depuis zéro" — `RenewSubscription` prolongeait déjà correctement
     * `current_period_end` depuis l'ancienne échéance (jamais depuis la date de paiement si payé
     * en avance), mais rien n'affichait ni ne rappelait la période en cours à l'utilisateur.
     *
     *   - `current_period_start` : début de la période ACTUELLEMENT payée (l'ancre utilisée par
     *     `RenewSubscription`, pas la date de création du compte) — affiché sur /billing à côté
     *     de `current_period_end`.
     *   - `expiry_reminder_{3,1,0}d_sent_at` : dédoublonnage des 3 rappels d'expiration (J-3, J-1,
     *     jour J), même principe que `trial_reminder_sent_at` pour l'essai gratuit — remis à
     *     `null` à chaque nouveau renouvellement (`RenewSubscription`) pour que la PROCHAINE
     *     échéance déclenche de nouveau ses propres rappels.
     */
    public function up(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->timestampTz('current_period_start')->nullable()->after('current_period_end');
            $table->timestampTz('expiry_reminder_3d_sent_at')->nullable()->after('trial_reminder_sent_at');
            $table->timestampTz('expiry_reminder_1d_sent_at')->nullable()->after('expiry_reminder_3d_sent_at');
            $table->timestampTz('expiry_reminder_0d_sent_at')->nullable()->after('expiry_reminder_1d_sent_at');
        });
    }

    public function down(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropColumn([
                'current_period_start',
                'expiry_reminder_3d_sent_at',
                'expiry_reminder_1d_sent_at',
                'expiry_reminder_0d_sent_at',
            ]);
        });
    }
};
