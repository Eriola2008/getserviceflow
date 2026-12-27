<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Flux de paiement complet (2026-12-27) : copié depuis `appointment_requests.payment_timing` au
 * moment où la vraie `Appointment` est créée — même patron que
 * `2026_12_25_100000_add_payment_collection_method_to_appointments_table.php`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->string('payment_timing')->nullable();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE appointments ADD CONSTRAINT appointments_payment_timing_check CHECK (payment_timing IS NULL OR payment_timing IN ('before_work', 'after_validation'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_payment_timing_check');
        }

        Schema::table('appointments', function (Blueprint $table) {
            $table->dropColumn('payment_timing');
        });
    }
};
