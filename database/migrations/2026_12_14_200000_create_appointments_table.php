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
     * 03_DATABASE_SCHEMA.md §6. Pas de colonne `address_id` : même décision que Phase 6 point 1
     * (`contracts.address_id` retirée) — `customer_addresses` n'existe toujours pas, aucune
     * adresse d'intervention distincte en V1.
     *
     * `unit_price`/`tax_rate`/`currency` (décision Phase 7, autorisation explicite) : absentes du
     * schéma littéral mais exigées par 06_BUSINESS_LOGIC.md §7.2/§13.2 (instantané du prix/TVA au
     * moment de la création, jamais recalculé). Remplies à la création depuis `contracts.*` si
     * `contract_id` est renseigné, sinon depuis `services.*` — jamais relues après coup.
     *
     * `rescheduled_to_appointment_id` (décision Phase 7, autorisation explicite) : FK composite
     * auto-référencée nullable, absente du schéma littéral mais exigée par §7.8 (« relier le
     * nouveau rendez-vous à l'ancien »). Pas de statut `rescheduled` séparé (absent de
     * l'énumération faisant foi) : l'ancien rendez-vous passe à `cancelled` et pointe vers le
     * nouveau via cette colonne.
     *
     * Pas de colonnes `confirmed_at`/`started_at`/`completed_at` : cette information est portée
     * par `appointment_status_history` (changed_by + created_at de la ligne correspondante),
     * jamais dupliquée ici.
     *
     * `UNIQUE(organization_id, id)` ajoutée dès maintenant : cible des futures FK composites
     * `appointment_reports.appointment_id`/`invoices.appointment_id` (Phases 8/9, non créées ici).
     */
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('customer_id');
            $table->foreignId('contract_id')->nullable();
            $table->foreignId('service_id');
            $table->string('title');
            $table->text('description')->nullable();
            $table->decimal('unit_price', 12, 2);
            $table->decimal('tax_rate', 5, 2);
            $table->char('currency', 3);
            $table->timestampTz('scheduled_start_at');
            $table->timestampTz('scheduled_end_at');
            $table->string('status')->default('scheduled');
            $table->text('cancellation_reason')->nullable();
            $table->foreignId('rescheduled_to_appointment_id')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['organization_id', 'id']);
            $table->index(['organization_id', 'status']);
            $table->index(['organization_id', 'scheduled_start_at']);

            $table->foreign(['organization_id', 'customer_id'])
                ->references(['organization_id', 'id'])
                ->on('customers')
                ->restrictOnDelete();

            $table->foreign(['organization_id', 'contract_id'])
                ->references(['organization_id', 'id'])
                ->on('contracts')
                ->restrictOnDelete();

            $table->foreign(['organization_id', 'service_id'])
                ->references(['organization_id', 'id'])
                ->on('services')
                ->restrictOnDelete();

            $table->foreign(['organization_id', 'rescheduled_to_appointment_id'])
                ->references(['organization_id', 'id'])
                ->on('appointments')
                ->restrictOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE appointments ADD CONSTRAINT appointments_status_check CHECK (status IN ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'))");
            DB::statement('ALTER TABLE appointments ADD CONSTRAINT appointments_unit_price_check CHECK (unit_price >= 0)');
            DB::statement('ALTER TABLE appointments ADD CONSTRAINT appointments_tax_rate_check CHECK (tax_rate >= 0)');
            DB::statement('ALTER TABLE appointments ADD CONSTRAINT appointments_scheduled_end_check CHECK (scheduled_end_at > scheduled_start_at)');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
