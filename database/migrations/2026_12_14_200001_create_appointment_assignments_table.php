<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * 03_DATABASE_SCHEMA.md §6. Pas de `deleted_at` : absente du schéma littéral (comme
     * `contract_schedules` en Phase 6) — une affectation n'a pas d'historique propre, elle est
     * simplement supprimée/recréée ; l'historique du rendez-vous lui-même vit dans
     * `appointment_status_history`.
     *
     * FK composite vers `organization_members` (en plus de `appointments`, déjà dans le schéma
     * littéral) : garantit qu'un collaborateur affecté appartient bien à la même organisation —
     * `organization_members` porte déjà `UNIQUE(organization_id, id)` depuis la Phase 2/5.
     */
    public function up(): void
    {
        Schema::create('appointment_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('appointment_id');
            $table->foreignId('organization_member_id');
            $table->timestamp('assigned_at')->useCurrent();
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['appointment_id', 'organization_member_id']);
            $table->index(['organization_id', 'organization_member_id']);

            $table->foreign(['organization_id', 'appointment_id'])
                ->references(['organization_id', 'id'])
                ->on('appointments')
                ->cascadeOnDelete();

            $table->foreign(['organization_id', 'organization_member_id'])
                ->references(['organization_id', 'id'])
                ->on('organization_members')
                ->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('appointment_assignments');
    }
};
