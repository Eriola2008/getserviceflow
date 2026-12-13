<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * 03_DATABASE_SCHEMA.md : architecture d'invitation dédiée (Phase 8, Option B). `role` exclut
     * volontairement `owner` par CHECK — aucune invitation ne peut créer de propriétaire. Le token
     * n'est jamais stocké en clair (seul son empreinte SHA-256 l'est).
     */
    public function up(): void
    {
        Schema::create('organization_invitations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->string('email');
            $table->string('role');
            $table->foreignId('invited_by')->constrained('users')->cascadeOnDelete();
            $table->string('token_hash')->unique();
            $table->string('status')->default('pending');
            $table->timestamp('expires_at');
            $table->timestamp('accepted_at')->nullable();
            $table->foreignId('accepted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['organization_id', 'status']);
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE organization_invitations ADD CONSTRAINT organization_invitations_role_check CHECK (role IN ('manager', 'employee'))");
            DB::statement("ALTER TABLE organization_invitations ADD CONSTRAINT organization_invitations_status_check CHECK (status IN ('pending', 'accepted', 'revoked', 'expired'))");

            // Anti-duplication : une seule invitation "pending" par (organisation, e-mail normalisé).
            DB::statement(
                'CREATE UNIQUE INDEX organization_invitations_org_email_pending_unique '
                .'ON organization_invitations (organization_id, LOWER(email)) '
                ."WHERE status = 'pending'"
            );
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('organization_invitations');
    }
};
