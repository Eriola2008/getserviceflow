<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Invitation client par e-mail (2026-12-24) : même convention que
     * `organization_invitations.token_hash` — seule l'empreinte SHA-256 du jeton est stockée,
     * jamais le jeton en clair. Contrairement aux invitations d'équipe (table dédiée, plusieurs
     * lignes possibles par organisation), un `Customer` ne peut avoir qu'UNE invitation active à
     * la fois : les champs vivent directement sur la ligne `customers`, réécrits à chaque
     * (ré)envoi plutôt que d'accumuler un historique dont aucune page n'a besoin.
     */
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->string('invitation_token_hash')->nullable()->unique()->after('remember_token');
            $table->timestamp('invitation_expires_at')->nullable()->after('invitation_token_hash');
            $table->timestamp('invitation_sent_at')->nullable()->after('invitation_expires_at');
        });
    }

    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->dropColumn(['invitation_token_hash', 'invitation_expires_at', 'invitation_sent_at']);
        });
    }
};
