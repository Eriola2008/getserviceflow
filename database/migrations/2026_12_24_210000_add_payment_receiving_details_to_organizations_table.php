<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 8b (2026-12-25) : coordonnées de réception de paiement configurables par l'organisation
 * (Mobile Money, bénéficiaire, instructions libres) — affichées au client sur ses factures
 * quand il choisit de payer directement l'entreprise (plutôt qu'en espèces à l'employé, voir
 * Lot 2/8c). Tout nullable : aucune organisation existante n'est obligée de les renseigner.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->string('payment_mobile_money_number')->nullable();
            $table->string('payment_beneficiary_name')->nullable();
            $table->text('payment_instructions')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn(['payment_mobile_money_number', 'payment_beneficiary_name', 'payment_instructions']);
        });
    }
};
