<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Migration additive (Phase 7.1, autorisation explicite du 2026-12-15) : ajoute les heures
     * RÉELLES de début/fin, distinctes des heures PRÉVUES (`scheduled_start_at`/`scheduled_end_at`,
     * jamais modifiées par celle-ci). Remplace la décision initiale de la migration
     * `2026_12_14_200000_create_appointments_table.php` (qui renvoyait cette information à
     * `appointment_status_history`) sans jamais la modifier rétroactivement — l'historique des
     * statuts reste intégralement conservé en parallèle, ces deux colonnes n'en sont qu'une lecture
     * directe plus pratique pour l'affichage et les futurs rapports (Phase 8/9).
     *
     * `timestampTz` comme les colonnes prévues : la connexion `pgsql` porte déjà
     * `'timezone' => 'UTC'` (`config/database.php`, correction Phase 7) — aucun nouveau risque de
     * dérive de fuseau horaire.
     */
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->timestampTz('started_at')->nullable()->after('scheduled_end_at');
            $table->timestampTz('completed_at')->nullable()->after('started_at');
        });
    }

    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->dropColumn(['started_at', 'completed_at']);
        });
    }
};
