<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Correction explicite (audit permissions, Partie 2.2) : l'essai gratuit de 14 jours doit être
     * consommé une seule fois PAR PERSONNE, jamais par organisation — un même propriétaire ne doit
     * jamais pouvoir regagner un essai en créant une nouvelle organisation. `user_id` est nullable
     * et `nullOnDelete` (jamais `cascadeOnDelete`) : la ligne doit survivre à la suppression du
     * compte, sinon supprimer son compte puis se réinscrire avec le même e-mail redonnerait un
     * essai — `email` reste alors la seule clé encore exploitable pour bloquer ce contournement.
     * `organization_id` est purement informatif (traçabilité), jamais une clé d'unicité.
     */
    public function up(): void
    {
        Schema::create('trial_consumptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('email')->index();
            $table->foreignId('organization_id')->nullable()->constrained('organizations')->nullOnDelete();
            $table->string('source')->default('trial');
            $table->timestampTz('consumed_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trial_consumptions');
    }
};
