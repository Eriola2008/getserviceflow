<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Refonte des moyens de réception (2026-12-28) : `App\Enums\PaymentMethod::Paypal` ajouté en plus
 * de `Card` (conservé, jamais retiré — voir `2026_12_27_110300_add_card_to_payment_method_check_constraints.php`
 * pour le même principe). Les deux contraintes CHECK Postgres doivent suivre l'enum à chaque
 * ajout.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_method_check');
            DB::statement("ALTER TABLE payments ADD CONSTRAINT payments_method_check CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'mobile_money', 'card', 'paypal', 'other'))");

            DB::statement('ALTER TABLE payment_proofs DROP CONSTRAINT IF EXISTS payment_proofs_payment_method_check');
            DB::statement("ALTER TABLE payment_proofs ADD CONSTRAINT payment_proofs_payment_method_check CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'mobile_money', 'card', 'paypal', 'other'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_method_check');
            DB::statement("ALTER TABLE payments ADD CONSTRAINT payments_method_check CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'mobile_money', 'card', 'other'))");

            DB::statement('ALTER TABLE payment_proofs DROP CONSTRAINT IF EXISTS payment_proofs_payment_method_check');
            DB::statement("ALTER TABLE payment_proofs ADD CONSTRAINT payment_proofs_payment_method_check CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'mobile_money', 'card', 'other'))");
        }
    }
};
