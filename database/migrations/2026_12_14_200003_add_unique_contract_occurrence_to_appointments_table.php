<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Migration additive (ne modifie aucune migration déjà exécutée) : garantit au niveau base
     * qu'une génération ne peut jamais créer deux interventions identiques pour le même contrat au
     * même horodatage de début — dernière ligne de défense contre les doublons en cas de
     * génération concurrente, en complément du verrouillage de ligne au niveau applicatif
     * (`GenerateAppointmentsFromContract`). Les lignes `contract_id IS NULL` (interventions
     * ponctuelles) ne sont jamais concernées : PostgreSQL ne considère jamais deux valeurs NULL
     * comme égales dans une contrainte UNIQUE.
     */
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->unique(['organization_id', 'contract_id', 'scheduled_start_at'], 'appointments_contract_occurrence_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->dropUnique('appointments_contract_occurrence_unique');
        });
    }
};
