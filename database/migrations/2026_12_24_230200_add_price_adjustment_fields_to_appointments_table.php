<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 2 (rework, 2026-12-25) : un employé arrivé sur place peut proposer un nouveau prix si le
 * travail réel diffère de la demande — jamais appliqué directement, `price_adjustment_status`
 * reste `pending` jusqu'à ce qu'un owner/manager valide (`unit_price` mis à jour) ou corrige
 * (`adjusted_price` remplacé par leur propre valeur avant validation). Le client est informé dans
 * les deux cas avant que le travail ne démarre (voir le futur garde-fou dans `StartAppointment`,
 * Lot 3 : aucun démarrage tant qu'un ajustement reste `pending`).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->decimal('adjusted_price', 10, 2)->nullable();
            $table->text('adjustment_reason')->nullable();
            $table->foreignId('price_adjusted_by')->nullable()->constrained('organization_members')->nullOnDelete();
            $table->timestamp('price_adjusted_at')->nullable();
            $table->string('price_adjustment_status')->nullable();
            $table->text('price_adjustment_decline_reason')->nullable();
            $table->foreignId('price_adjustment_reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('price_adjustment_reviewed_at')->nullable();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE appointments ADD CONSTRAINT appointments_price_adjustment_status_check CHECK (price_adjustment_status IS NULL OR price_adjustment_status IN ('pending', 'approved', 'declined'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_price_adjustment_status_check');
        }

        Schema::table('appointments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('price_adjusted_by');
            $table->dropConstrainedForeignId('price_adjustment_reviewed_by');
            $table->dropColumn([
                'adjusted_price',
                'adjustment_reason',
                'price_adjusted_at',
                'price_adjustment_status',
                'price_adjustment_decline_reason',
                'price_adjustment_reviewed_at',
            ]);
        });
    }
};
