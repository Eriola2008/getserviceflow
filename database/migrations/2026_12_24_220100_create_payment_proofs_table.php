<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 8c (2026-12-25) : preuve de paiement manuel — soumise soit par le client (depuis son
 * portail, avec capture photo), soit par un employé déclarant des espèces reçues sur sa mission
 * (Lot 3, sans photo obligatoire) — exactement une des deux colonnes `submitted_by_customer_id`/
 * `submitted_by_member_id` est renseignée, jamais les deux ni aucune (contrainte CHECK Postgres).
 * Jamais payée automatiquement : seul `ValidatePaymentProof` (owner/manager) fait passer la
 * facture à `paid`. `invoice_status_before` permet à `DeclinePaymentProof` de restaurer
 * exactement le statut `issued`/`sent` d'origine, jamais une valeur devinée.
 *
 * FK composite (organization_id, invoice_id) : même défense en profondeur que
 * `appointment_photos` — le Global Scope organisation seul ne suffit jamais à garantir
 * l'isolation, voir `BelongsToOrganization`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_proofs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('invoice_id');
            $table->foreignId('submitted_by_customer_id')->nullable()->constrained('customers')->cascadeOnDelete();
            $table->foreignId('submitted_by_member_id')->nullable()->constrained('organization_members')->cascadeOnDelete();
            $table->decimal('amount', 12, 2);
            $table->date('paid_at');
            $table->string('payment_method');
            $table->string('payment_reference')->nullable();
            $table->string('photo_disk')->nullable();
            $table->string('photo_path')->nullable();
            $table->string('photo_mime_type')->nullable();
            $table->string('status')->default('pending');
            $table->string('invoice_status_before');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('decline_reason')->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'invoice_id']);

            $table->foreign(['organization_id', 'invoice_id'])
                ->references(['organization_id', 'id'])
                ->on('invoices')
                ->cascadeOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement(
                'ALTER TABLE payment_proofs ADD CONSTRAINT payment_proofs_submitted_by_check '.
                'CHECK (num_nonnulls(submitted_by_customer_id, submitted_by_member_id) = 1)',
            );
            DB::statement("ALTER TABLE payment_proofs ADD CONSTRAINT payment_proofs_payment_method_check CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'mobile_money', 'other'))");
            DB::statement("ALTER TABLE payment_proofs ADD CONSTRAINT payment_proofs_status_check CHECK (status IN ('pending', 'approved', 'declined'))");
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_proofs');
    }
};
