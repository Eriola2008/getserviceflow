<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Phase 8 (décision D, autorisation explicite du 2026-12-15) : migration additive — jamais de
     * modification de la migration historique `2026_12_15_100001_create_appointment_photos_table`.
     * Rattachement optionnel d'une photo d'intervention à un rapport. `nullOnDelete` (jamais
     * `cascadeOnDelete`) : la suppression d'un rapport — qui ne devrait de toute façon jamais se
     * produire depuis l'application, Décision B — ne doit jamais entraîner la suppression d'une
     * photo. Les photos existantes (Phase 7.1) ne sont ni modifiées ni déplacées : cette colonne
     * est simplement NULL pour toutes.
     */
    public function up(): void
    {
        Schema::table('appointment_photos', function (Blueprint $table) {
            $table->foreignId('appointment_report_id')->nullable()->after('appointment_id');

            $table->foreign(['organization_id', 'appointment_report_id'])
                ->references(['organization_id', 'id'])
                ->on('appointment_reports')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('appointment_photos', function (Blueprint $table) {
            $table->dropForeign(['organization_id', 'appointment_report_id']);
            $table->dropColumn('appointment_report_id');
        });
    }
};
