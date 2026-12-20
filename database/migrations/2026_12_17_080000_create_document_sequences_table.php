<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Phase 9 (autorisation explicite du 2026-12-15) : compteur séquentiel par organisation, par
     * type de document et par année (numérotation remise à zéro chaque année civile — contrainte
     * d'unicité composite, seule source de vérité sur le format). `document_type` ne porte que
     * `invoice` en V1 (pas de devis — `01_MVP_SPECIFICATIONS.md` §3).
     */
    public function up(): void
    {
        Schema::create('document_sequences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->string('document_type');
            $table->unsignedSmallInteger('year');
            $table->unsignedInteger('current_number')->default(0);
            $table->timestamps();

            $table->unique(['organization_id', 'document_type', 'year']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('document_sequences');
    }
};
