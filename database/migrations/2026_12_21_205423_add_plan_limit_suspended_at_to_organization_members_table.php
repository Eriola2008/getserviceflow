<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Distingue une suspension automatique liée à une rétrogradation de formule (`status` =
     * `suspended` ET cette colonne renseignée) d'une désactivation manuelle par l'owner/manager
     * (`status` = `suspended`, colonne `null`) — indispensable pour qu'un upgrade ultérieur ne
     * réactive JAMAIS un membre volontairement désactivé pour une tout autre raison
     * (`SyncEmployeeAccessWithPlanLimit`).
     */
    public function up(): void
    {
        Schema::table('organization_members', function (Blueprint $table) {
            $table->timestamp('plan_limit_suspended_at')->nullable()->after('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('organization_members', function (Blueprint $table) {
            $table->dropColumn('plan_limit_suspended_at');
        });
    }
};
