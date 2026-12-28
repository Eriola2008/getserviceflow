<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Bug signalé par le porteur du projet (2026-12-28) : `payment_cash_accepted` valait `true` par
 * défaut pour TOUTE organisation, y compris celle qui n'a jamais ouvert ses paramètres de
 * paiement — le client voyait "Les espèces sont acceptées" et le bouton "J'ai payé" s'affichait
 * sans aucune coordonnée réelle. Le défaut passe à `false` pour toute nouvelle organisation.
 * Pour les organisations déjà en base : seules celles qui n'ont STRICTEMENT rien renseigné
 * ailleurs (aucun moyen legacy, aucune instruction libre, et donc aucune ligne dans
 * `organization_payment_methods` après la reprise de la migration précédente) repassent à
 * `false` — une organisation qui a déjà réellement configuré un moyen quelconque garde sa valeur
 * actuelle inchangée, jamais modifiée rétroactivement sans raison.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->boolean('payment_cash_accepted')->default(false)->change();
        });

        $configuredOrganizationIds = DB::table('organization_payment_methods')
            ->distinct()
            ->pluck('organization_id');

        DB::table('organizations')
            ->whereNotIn('id', $configuredOrganizationIds)
            ->whereNull('payment_instructions')
            ->update(['payment_cash_accepted' => false]);
    }

    public function down(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->boolean('payment_cash_accepted')->default(true)->change();
        });
    }
};
