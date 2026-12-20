<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * 03_DATABASE_SCHEMA.md §4. `customer_addresses`/`customer_contacts` volontairement absentes
     * (décision Phase 4 : aucun module consommateur ne justifie encore plusieurs sites/contacts
     * par client — à réintroduire quand un besoin réel apparaîtra, pas par anticipation).
     * `UNIQUE(organization_id, id)` ajoutée dès maintenant : permet aux futures tables (Phases 6/7/9
     * — contracts/appointments/invoices) de référencer `customers` par FK composite
     * (02_TECHNICAL_ARCHITECTURE.md §5.2) sans migration destructive ultérieure.
     */
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->string('customer_number');
            $table->string('name');
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('address')->nullable();
            $table->text('notes')->nullable();
            $table->string('status')->default('active');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['organization_id', 'customer_number']);
            $table->unique(['organization_id', 'id']);
            $table->index(['organization_id', 'status']);
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE customers ADD CONSTRAINT customers_status_check CHECK (status IN ('active', 'archived'))");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};
