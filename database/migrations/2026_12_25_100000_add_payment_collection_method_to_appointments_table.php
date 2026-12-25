<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 2 (rework, 2026-12-25) : copié depuis `appointment_requests.payment_collection_method` au
 * moment où le client accepte l'offre de prix (`CreateAppointment`) — visible par l'employé sur sa
 * mission (Lot 3) pour qu'il sache s'il doit encaisser des espèces ou non.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->string('payment_collection_method')->nullable();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE appointments ADD CONSTRAINT appointments_payment_collection_method_check CHECK (payment_collection_method IS NULL OR payment_collection_method IN ('cash_to_employee', 'pay_directly'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_payment_collection_method_check');
        }

        Schema::table('appointments', function (Blueprint $table) {
            $table->dropColumn('payment_collection_method');
        });
    }
};
