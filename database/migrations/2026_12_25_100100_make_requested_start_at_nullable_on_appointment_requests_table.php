<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 2 (rework, 2026-12-25) : AJOUT 2 permet au client de ne pas préciser de date/heure ("dès que
 * possible") — oubli de la migration d'enrichissement précédente, qui avait rendu `service_id`
 * optionnel mais pas cette colonne restée `NOT NULL` depuis la création de la table.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->timestamp('requested_start_at')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->timestamp('requested_start_at')->nullable(false)->change();
        });
    }
};
