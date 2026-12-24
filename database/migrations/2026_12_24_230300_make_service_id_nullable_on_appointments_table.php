<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 2 (rework, 2026-12-25) : une mission issue d'une demande client sans service de catalogue
 * (texte libre) n'a pas de `service_id` — la FK composite (organization_id, service_id) existante
 * tolère déjà `service_id IS NULL` nativement (comportement SQL standard, jamais vérifiée dans ce
 * cas), aucune modification de la contrainte nécessaire, seule la colonne devient nullable.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->foreignId('service_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->foreignId('service_id')->nullable(false)->change();
        });
    }
};
