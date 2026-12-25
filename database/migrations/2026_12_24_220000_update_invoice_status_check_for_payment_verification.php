<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Lot 8c (2026-12-25) : nouvelle valeur `payment_pending_verification` pour `invoices.status` —
 * même patron que `2026_12_24_200000_add_validation_fields_to_appointments_table` (drop/recreate
 * la contrainte CHECK Postgres, absente sous SQLite donc gardée `pgsql` seul).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE invoices DROP CONSTRAINT invoices_status_check');
            DB::statement("ALTER TABLE invoices ADD CONSTRAINT invoices_status_check CHECK (status IN ('draft', 'issued', 'sent', 'payment_pending_verification', 'paid', 'cancelled'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE invoices DROP CONSTRAINT IF EXISTS invoices_status_check');
            DB::statement("ALTER TABLE invoices ADD CONSTRAINT invoices_status_check CHECK (status IN ('draft', 'issued', 'sent', 'paid', 'cancelled'))");
        }
    }
};
