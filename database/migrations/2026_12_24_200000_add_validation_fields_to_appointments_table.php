<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 1 (validation finale isolée, 2026-12-25) : un employé qui termine une mission ne la rend
 * plus directement `completed` — elle passe par `awaiting_validation` jusqu'à ce qu'un
 * owner/manager la valide explicitement. `validated_at`/`validated_by` tracent QUI a validé et
 * QUAND (jamais déduit de `completed_at`, qui reste l'horodatage réel de fin de travail par
 * l'employé — deux évènements distincts). `correction_reason` est le motif obligatoire quand la
 * mission est renvoyée en correction (`awaiting_validation` -> `in_progress`).
 *
 * `appointments_status_check` (contrainte CHECK Postgres posée à la création de la table) doit
 * être recréée pour accepter la nouvelle valeur — absente sous SQLite (suite de tests), d'où le
 * garde `pgsql` seul, même patron que `2026_12_19_090000_add_plan_and_trial_to_subscriptions_table`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->timestamp('validated_at')->nullable();
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('correction_reason')->nullable();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointments DROP CONSTRAINT appointments_status_check');
            DB::statement("ALTER TABLE appointments ADD CONSTRAINT appointments_status_check CHECK (status IN ('scheduled', 'confirmed', 'in_progress', 'awaiting_validation', 'completed', 'cancelled', 'no_show'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_status_check');
            DB::statement("ALTER TABLE appointments ADD CONSTRAINT appointments_status_check CHECK (status IN ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'))");
        }

        Schema::table('appointments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('validated_by');
            $table->dropColumn(['validated_at', 'correction_reason']);
        });
    }
};
