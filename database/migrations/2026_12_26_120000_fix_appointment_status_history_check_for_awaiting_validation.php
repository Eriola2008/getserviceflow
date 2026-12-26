<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Audit pré-lancement (2026-12-26) : bug réel trouvé en testant le parcours employé de bout en
 * bout — `2026_12_24_200000_add_validation_fields_to_appointments_table.php` a recréé
 * `appointments_status_check` pour accepter `awaiting_validation`, mais jamais la contrainte
 * jumelle sur `appointment_status_history.new_status` (posée par
 * `2026_12_14_200002_create_appointment_status_history_table.php`, qui liste encore les 6
 * valeurs d'origine). Conséquence en production : CHAQUE tentative d'un employé de terminer une
 * mission (`CompleteAppointment`, qui insère une ligne d'historique vers `awaiting_validation`)
 * échouait avec une violation de contrainte PostgreSQL — 500 brut, mission bloquée en
 * "in_progress" pour toujours, aucun moyen de la terminer.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointment_status_history DROP CONSTRAINT appointment_status_history_new_status_check');
            DB::statement("ALTER TABLE appointment_status_history ADD CONSTRAINT appointment_status_history_new_status_check CHECK (new_status IN ('scheduled', 'confirmed', 'in_progress', 'awaiting_validation', 'completed', 'cancelled', 'no_show'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointment_status_history DROP CONSTRAINT IF EXISTS appointment_status_history_new_status_check');
            DB::statement("ALTER TABLE appointment_status_history ADD CONSTRAINT appointment_status_history_new_status_check CHECK (new_status IN ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'))");
        }
    }
};
