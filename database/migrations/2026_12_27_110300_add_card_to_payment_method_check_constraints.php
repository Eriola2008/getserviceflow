<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Flux de paiement complet (2026-12-27) : `App\Enums\PaymentMethod::Card` ajouté — jamais un
 * numéro de carte stocké nulle part (le paiement réel se fait hors plateforme via
 * `organizations.payment_card_link`), uniquement une étiquette sur une preuve de paiement/un
 * paiement enregistré. Les deux contraintes CHECK Postgres listant les valeurs autorisées
 * (`2026_12_17_080003_create_payments_table.php`, `2026_12_24_220100_create_payment_proofs_table.php`)
 * doivent être mises à jour en même temps que l'enum, comme déjà documenté dans ces deux fichiers.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_method_check');
            DB::statement("ALTER TABLE payments ADD CONSTRAINT payments_method_check CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'mobile_money', 'card', 'other'))");

            DB::statement('ALTER TABLE payment_proofs DROP CONSTRAINT IF EXISTS payment_proofs_payment_method_check');
            DB::statement("ALTER TABLE payment_proofs ADD CONSTRAINT payment_proofs_payment_method_check CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'mobile_money', 'card', 'other'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_method_check');
            DB::statement("ALTER TABLE payments ADD CONSTRAINT payments_method_check CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'mobile_money', 'other'))");

            DB::statement('ALTER TABLE payment_proofs DROP CONSTRAINT IF EXISTS payment_proofs_payment_method_check');
            DB::statement("ALTER TABLE payment_proofs ADD CONSTRAINT payment_proofs_payment_method_check CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'mobile_money', 'other'))");
        }
    }
};
