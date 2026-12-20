<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Phase 9 : suivi manuel des paiements (`03_DATABASE_SCHEMA.md` §8 — pas d'intégration de
     * paiement réelle, aucun encaissement en ligne). Chaque paiement est rattaché à UNE SEULE
     * facture (`invoice_id`, jamais `payment_allocations` — décision V1 déjà actée). Plusieurs
     * paiements peuvent exister pour la même facture (paiement partiel, `06_BUSINESS_LOGIC.md`
     * §10.5) ; le solde et le statut `paid` se déduisent de leur somme, jamais stockés ici.
     */
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('customer_id');
            $table->foreignId('invoice_id');
            $table->string('payment_reference')->nullable();
            $table->decimal('amount', 12, 2);
            $table->char('currency', 3);
            $table->string('payment_method');
            $table->timestampTz('paid_at');
            $table->foreignId('received_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'invoice_id']);

            $table->foreign(['organization_id', 'customer_id'])
                ->references(['organization_id', 'id'])
                ->on('customers')
                ->restrictOnDelete();

            $table->foreign(['organization_id', 'invoice_id'])
                ->references(['organization_id', 'id'])
                ->on('invoices')
                ->restrictOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE payments ADD CONSTRAINT payments_method_check CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'mobile_money', 'other'))");
            DB::statement('ALTER TABLE payments ADD CONSTRAINT payments_amount_check CHECK (amount > 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
