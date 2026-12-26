<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Annuaire universel client (demande explicite du porteur du projet, retour terrain, 2026-12-26)
 * : une demande de service n'est plus un seul `service_id` optionnel — le client coche plusieurs
 * articles de l'annuaire fixe (`UNIVERSAL_CLEANING_CATALOG`, jamais le catalogue propre à
 * l'organisation) avec une quantité chacun, plus un ou plusieurs articles "Autre" en texte libre.
 * `icon`/`label` sont dupliqués ici (pas de FK vers une table de catalogue, qui n'existe pas :
 * l'annuaire est une simple constante côté frontend) pour que la ligne reste lisible même si le
 * libellé de l'annuaire change plus tard. Immuable comme `appointment_photos` (pas d'`updated_at`)
 * : une demande n'est jamais éditée, seulement acceptée/refusée/remplacée par une nouvelle.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointment_request_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('appointment_request_id');
            $table->string('icon')->nullable();
            $table->string('label');
            $table->unsignedInteger('quantity')->default(1);
            $table->boolean('is_custom')->default(false);
            $table->timestamp('created_at')->useCurrent();

            $table->index(['organization_id', 'appointment_request_id']);

            $table->foreign(['organization_id', 'appointment_request_id'])
                ->references(['organization_id', 'id'])
                ->on('appointment_requests')
                ->cascadeOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointment_request_items ADD CONSTRAINT appointment_request_items_quantity_check CHECK (quantity > 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('appointment_request_items');
    }
};
