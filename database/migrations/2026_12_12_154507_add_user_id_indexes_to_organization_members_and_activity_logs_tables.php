<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Migration additive (revue indépendante Phase 7) : organization_members.user_id est filtré
     * seul sur chaque requête authentifiée (ResolveOrganizationContext), sans bénéficier des
     * index composites existants (organization_id, user_id) ni (organization_id, id), qui ne
     * couvrent pas une recherche par user_id en tête. N'affecte aucune donnée, n'altère aucun
     * index existant.
     */
    public function up(): void
    {
        Schema::table('organization_members', function (Blueprint $table) {
            $table->index('user_id', 'organization_members_user_id_index');
        });

        Schema::table('activity_logs', function (Blueprint $table) {
            $table->index('user_id', 'activity_logs_user_id_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('organization_members', function (Blueprint $table) {
            $table->dropIndex('organization_members_user_id_index');
        });

        Schema::table('activity_logs', function (Blueprint $table) {
            $table->dropIndex('activity_logs_user_id_index');
        });
    }
};
