<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Flux de paiement complet (demande explicite du porteur du projet, 2026-12-27) : complète les 3
 * colonnes de `2026_12_24_210000_add_payment_receiving_details_to_organizations_table.php` avec
 * les moyens de réception réels (Mobile Money avec réseau, virement bancaire, lien de paiement
 * carte) et le choix, au niveau de l'organisation, de qui le client paie (`payment_collection_method`,
 * déjà utilisé sur `appointment_requests`/`appointments` mais jusqu'ici choisi par le client à
 * chaque demande — devient ici une valeur par défaut de repli, jamais une suppression du choix
 * client existant). `payment_card_link` est volontairement une simple URL : jamais de numéro de
 * carte stocké, le paiement réel se fait hors plateforme via ce lien.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->string('payment_mobile_money_network')->nullable()->after('payment_mobile_money_number');
            $table->string('payment_bank_name')->nullable()->after('payment_mobile_money_network');
            $table->string('payment_bank_account_name')->nullable()->after('payment_bank_name');
            $table->string('payment_bank_account_number')->nullable()->after('payment_bank_account_name');
            $table->string('payment_card_link')->nullable()->after('payment_bank_account_number');
            $table->boolean('payment_cash_accepted')->default(true)->after('payment_card_link');
            $table->string('payment_collection_method')->nullable()->after('payment_cash_accepted');
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE organizations ADD CONSTRAINT organizations_payment_collection_method_check CHECK (payment_collection_method IS NULL OR payment_collection_method IN ('cash_to_employee', 'pay_directly'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE organizations DROP CONSTRAINT IF EXISTS organizations_payment_collection_method_check');
        }

        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn([
                'payment_mobile_money_network',
                'payment_bank_name',
                'payment_bank_account_name',
                'payment_bank_account_number',
                'payment_card_link',
                'payment_cash_accepted',
                'payment_collection_method',
            ]);
        });
    }
};
