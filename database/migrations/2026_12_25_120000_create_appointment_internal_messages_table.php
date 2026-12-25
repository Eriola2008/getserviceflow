<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 5 (2026-12-25) : messagerie INTERNE à l'équipe (owner/manager/employé assigné) sur une
 * mission précise — jamais visible au client, jamais mélangée à `appointment_messages` (le fil
 * client existant). Table dédiée plutôt qu'un simple drapeau `is_internal` sur la table
 * existante : élimine tout risque qu'une requête client oublie ce filtre et expose un message
 * interne par erreur — la séparation est structurelle, pas seulement conditionnelle.
 *
 * Texte et note vocale ne s'excluent pas (une note vocale peut avoir une légende texte), mais au
 * moins l'un des deux est obligatoire — jamais un message complètement vide.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointment_internal_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('appointment_id')->constrained('appointments')->cascadeOnDelete();
            $table->foreignId('author_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('author_name');
            $table->text('body')->nullable();
            $table->string('voice_disk')->nullable();
            $table->string('voice_path')->nullable();
            $table->unsignedInteger('voice_duration_seconds')->nullable();
            $table->string('voice_mime_type')->nullable();
            $table->timestamps();

            $table->index(['appointment_id', 'created_at']);
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointment_internal_messages ADD CONSTRAINT appointment_internal_messages_body_or_voice_check CHECK (num_nonnulls(body, voice_path) >= 1)');
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointment_internal_messages DROP CONSTRAINT IF EXISTS appointment_internal_messages_body_or_voice_check');
        }

        Schema::dropIfExists('appointment_internal_messages');
    }
};
