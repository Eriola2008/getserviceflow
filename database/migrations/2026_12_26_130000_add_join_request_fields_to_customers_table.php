<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Auto-inscription client + choix d'entreprise (demande du porteur du projet, 2026-12-26) : un
 * client peut désormais créer sa propre ligne `Customer` lui-même (sur `/client`, en choisissant
 * une organisation dans un annuaire public) plutôt que d'être systématiquement créé par l'owner.
 * `join_status` reste `NULL` pour toute ligne existante ou créée par l'owner (flux inchangé,
 * jamais bloqué) — seules les nouvelles lignes auto-créées démarrent à `pending`, jusqu'à ce
 * qu'un owner/manager accepte ou refuse (`CustomerController::acceptJoinRequest()`/
 * `declineJoinRequest()`).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->string('join_status')->nullable()->after('status');
            $table->timestamp('join_requested_at')->nullable()->after('join_status');
            $table->timestamp('join_responded_at')->nullable()->after('join_requested_at');
            $table->foreignId('join_responded_by')->nullable()->after('join_responded_at')->constrained('users')->nullOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE customers ADD CONSTRAINT customers_join_status_check CHECK (join_status IS NULL OR join_status IN ('pending', 'accepted', 'declined'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_join_status_check');
        }

        Schema::table('customers', function (Blueprint $table) {
            $table->dropConstrainedForeignId('join_responded_by');
            $table->dropColumn(['join_status', 'join_requested_at', 'join_responded_at']);
        });
    }
};
