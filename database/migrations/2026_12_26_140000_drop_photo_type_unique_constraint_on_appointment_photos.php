<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Photos Avant/Après illimitées (demande explicite du porteur du projet, retour terrain,
 * 2026-12-26 — remplace la décision Phase 7.1/8 ci-dessous) : un employé doit pouvoir prendre
 * autant de photos Avant/Après que le job l'exige (canapé sous tous les angles, tapis, matelas,
 * pièce entière...), jamais limité à une seule. `UNIQUE(appointment_id, photo_type)` posée par
 * `2026_12_18_100000_add_photo_type_to_appointment_photos_table.php` retirée — rien d'autre ne
 * change, `photo_type` reste 'before'/'after'/NULL comme avant.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointment_photos', function (Blueprint $table) {
            $table->dropUnique(['appointment_id', 'photo_type']);
        });
    }

    public function down(): void
    {
        Schema::table('appointment_photos', function (Blueprint $table) {
            $table->unique(['appointment_id', 'photo_type']);
        });
    }
};
