<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Photos Avant/Après obligatoires (retour terrain d'Abiola, Partie 4) : colonne additive,
     * nullable — les photos existantes (dépôts génériques antérieurs, Phase 7.1/8) restent
     * `photo_type = NULL`, jamais invalidées. `UNIQUE(appointment_id, photo_type)` garantit au
     * plus UNE photo « before » et UNE photo « after » par intervention (MVP : deux photos au
     * total) — les valeurs NULL ne sont jamais comparées égales entre elles en SQL standard
     * (PostgreSQL et SQLite), donc cette contrainte ne limite jamais le nombre de photos
     * génériques non typées.
     */
    public function up(): void
    {
        Schema::table('appointment_photos', function (Blueprint $table) {
            $table->string('photo_type')->nullable()->after('appointment_report_id');
            $table->unique(['appointment_id', 'photo_type']);
        });
    }

    public function down(): void
    {
        Schema::table('appointment_photos', function (Blueprint $table) {
            $table->dropUnique(['appointment_id', 'photo_type']);
            $table->dropColumn('photo_type');
        });
    }
};
