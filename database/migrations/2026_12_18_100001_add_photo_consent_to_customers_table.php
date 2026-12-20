<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Consentement photo Avant/Après (retour terrain d'Abiola, Partie 4, « Protection de la vie
     * privée ») : capturé une seule fois par cliente (pas par intervention) au moment de sa
     * création/modification, par le patron/manager en son nom — aucun portail client n'existe en
     * V1 pour que la cliente le signe elle-même (hors périmètre actuel, cf.
     * `01_MVP_SPECIFICATIONS.md` §3 « Portail client... différé en V3 »). `NULL` = jamais demandé
     * (clientes déjà existantes) ; additif, aucune donnée existante invalidée. Volontairement non
     * bloquant pour démarrer/terminer une mission (seules les photos elles-mêmes, Avant et Après,
     * sont des conditions bloquantes — décision explicite, le consentement reste une donnée à
     * renseigner par le patron, pas une mécanique d'exécution forcée en V1).
     */
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->timestampTz('photo_consent_at')->nullable()->after('notes');
        });
    }

    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->dropColumn('photo_consent_at');
        });
    }
};
