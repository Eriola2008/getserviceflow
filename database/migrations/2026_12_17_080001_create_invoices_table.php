<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Phase 9 (autorisation explicite du 2026-12-15) : `03_DATABASE_SCHEMA.md` §8. `invoice_number`
     * nullable : une facture `draft` n'a pas encore de numéro définitif — attribué uniquement à
     * l'émission (`IssueInvoice`), sous verrou, depuis `document_sequences` (06_BUSINESS_LOGIC.md
     * §10.3). PostgreSQL autorise plusieurs NULL sous un index unique — aucun conflit entre
     * brouillons tant qu'aucun n'est émis.
     *
     * Pas de `partially_paid` dans l'énumération `status` (décision Phase 9, voir
     * `03_DATABASE_SCHEMA.md` §8 — statut calculé, jamais stocké). `subtotal`/`tax_amount`/
     * `total_amount` toujours recalculés serveur depuis `invoice_items`, jamais acceptés du client.
     */
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('customer_id');
            $table->foreignId('appointment_id')->nullable();
            $table->foreignId('contract_id')->nullable();
            $table->string('invoice_number')->nullable();
            $table->string('status')->default('draft');
            $table->date('issue_date')->nullable();
            $table->date('due_date')->nullable();
            $table->decimal('subtotal', 12, 2)->default(0);
            $table->decimal('tax_amount', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2)->default(0);
            $table->char('currency', 3);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('issued_at')->nullable();
            $table->timestampTz('sent_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['organization_id', 'id']);
            $table->unique(['organization_id', 'invoice_number']);
            $table->index(['organization_id', 'status']);

            $table->foreign(['organization_id', 'customer_id'])
                ->references(['organization_id', 'id'])
                ->on('customers')
                ->restrictOnDelete();

            $table->foreign(['organization_id', 'appointment_id'])
                ->references(['organization_id', 'id'])
                ->on('appointments')
                ->restrictOnDelete();

            $table->foreign(['organization_id', 'contract_id'])
                ->references(['organization_id', 'id'])
                ->on('contracts')
                ->restrictOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE invoices ADD CONSTRAINT invoices_status_check CHECK (status IN ('draft', 'issued', 'sent', 'paid', 'cancelled'))");
            DB::statement('ALTER TABLE invoices ADD CONSTRAINT invoices_subtotal_check CHECK (subtotal >= 0)');
            DB::statement('ALTER TABLE invoices ADD CONSTRAINT invoices_tax_amount_check CHECK (tax_amount >= 0)');
            DB::statement('ALTER TABLE invoices ADD CONSTRAINT invoices_total_amount_check CHECK (total_amount >= 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
