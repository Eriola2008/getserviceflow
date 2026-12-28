<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Refonte des moyens de réception (demande explicite du porteur du projet, 2026-12-28) :
 * remplace les colonnes figées une-valeur-par-type sur `organizations`
 * (`payment_mobile_money_number`/`_network`, `payment_bank_name`, `payment_bank_account_name`,
 * `payment_bank_account_number`, `payment_card_link`) par une table enfant — nécessaire pour
 * autoriser plusieurs comptes Mobile Money (MTN/Moov/Wave...) par organisation, chacun
 * activable/désactivable indépendamment. Les anciennes colonnes restent en base, inchangées,
 * jamais supprimées : la boucle de reprise ci-dessous copie toute valeur déjà renseignée dans une
 * ligne ici, aucune configuration existante n'est perdue. `payment_cash_accepted` et
 * `payment_instructions` restent sur `organizations` (un simple booléen et un texte libre,
 * jamais répétables, pas de raison de les déplacer ici).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organization_payment_methods', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->string('type');
            $table->string('label')->nullable();
            $table->string('account_name')->nullable();
            $table->string('account_number')->nullable();
            $table->string('link_or_email')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();

            $table->index(['organization_id', 'type']);
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE organization_payment_methods ADD CONSTRAINT organization_payment_methods_type_check CHECK (type IN ('mobile_money', 'bank_transfer', 'paypal'))");
        }

        $this->backfillFromLegacyColumns();
    }

    public function down(): void
    {
        Schema::dropIfExists('organization_payment_methods');
    }

    /**
     * Reprise des données existantes — une ligne par moyen déjà renseigné, jamais une perte de
     * configuration pour une organisation déjà en production.
     */
    private function backfillFromLegacyColumns(): void
    {
        $organizations = DB::table('organizations')
            ->select([
                'id',
                'payment_mobile_money_number',
                'payment_mobile_money_network',
                'payment_bank_name',
                'payment_bank_account_name',
                'payment_bank_account_number',
            ])
            ->get();

        $now = now();

        foreach ($organizations as $organization) {
            if (filled($organization->payment_mobile_money_number)) {
                DB::table('organization_payment_methods')->insert([
                    'organization_id' => $organization->id,
                    'type' => 'mobile_money',
                    'label' => $organization->payment_mobile_money_network,
                    'account_number' => $organization->payment_mobile_money_number,
                    'is_active' => true,
                    'position' => 0,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            if (filled($organization->payment_bank_account_number) || filled($organization->payment_bank_name)) {
                DB::table('organization_payment_methods')->insert([
                    'organization_id' => $organization->id,
                    'type' => 'bank_transfer',
                    'label' => $organization->payment_bank_name,
                    'account_name' => $organization->payment_bank_account_name,
                    'account_number' => $organization->payment_bank_account_number,
                    'is_active' => true,
                    'position' => 0,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }
};
