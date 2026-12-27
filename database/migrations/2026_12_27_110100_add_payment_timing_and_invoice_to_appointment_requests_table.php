<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Flux de paiement complet (2026-12-27) : `payment_timing` (avant/après) est un choix du client à
 * la demande, jamais un défaut d'organisation (contrairement à `payment_collection_method`) —
 * voir `App\Enums\PaymentTiming`. `invoice_id` pointe vers la facture créée dès la mise à prix
 * quand le paiement est "avant" (`AppointmentRequestController::offerPrice()`), le temps que le
 * client paie et qu'une vraie `Appointment` soit créée (`ValidatePaymentProof`, jamais avant) —
 * lien volontairement court terme, recopié vers `invoices.appointment_id` dès confirmation du
 * paiement, jamais une seconde source de vérité durable. FK composite `(organization_id,
 * invoice_id)` vers `invoices(organization_id, id)` — même patron de défense en profondeur que
 * les autres FK multi-tenant de cette table.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->string('payment_timing')->nullable()->after('payment_collection_method');
            $table->foreignId('invoice_id')->nullable()->after('appointment_id');
        });

        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->foreign(['organization_id', 'invoice_id'])
                ->references(['organization_id', 'id'])
                ->on('invoices')
                ->nullOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE appointment_requests ADD CONSTRAINT appointment_requests_payment_timing_check CHECK (payment_timing IS NULL OR payment_timing IN ('before_work', 'after_validation'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointment_requests DROP CONSTRAINT IF EXISTS appointment_requests_payment_timing_check');
        }

        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->dropForeign(['organization_id', 'invoice_id']);
            $table->dropColumn(['payment_timing', 'invoice_id']);
        });
    }
};
