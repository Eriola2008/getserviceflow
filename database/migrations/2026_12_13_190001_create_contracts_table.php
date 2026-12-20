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
     * 03_DATABASE_SCHEMA.md §5. Pas de colonne `address_id` (décision Phase 6 point 1) : un
     * contrat est directement rattaché au client, cohérent avec l'absence de
     * `customer_addresses` depuis la Phase 4.
     *
     * `unit_price`/`tax_rate`/`currency` (décision Phase 6 point 4 et point A) : valeurs propres
     * au contrat, pré-remplies depuis le service au moment de la création (logique applicative),
     * jamais recalculées depuis le catalogue par la suite — aucune contrainte de colonne ne doit
     * les relier au service, l'indépendance est garantie par l'absence totale de recalcul, pas par
     * le schéma.
     *
     * FK composites (03_DATABASE_SCHEMA.md §15, correction Phase 6) : `customer_id`/`service_id`
     * ne sont pas déclarées via `constrained()` (FK simple sur `id` uniquement) mais via une FK
     * composite explicite `(organization_id, X_id)` — seule façon de garantir, au niveau base, que
     * la ressource référencée appartient à la même organisation (une FK simple sur `id` ne
     * protégerait pas contre une référence inter-organisation si la validation applicative était un
     * jour contournée ou buguée).
     *
     * `ON DELETE RESTRICT` sur les deux : ni les clients (Phase 4) ni les services (`06_BUSINESS_
     * LOGIC.md` §6.3) ne sont jamais supprimés physiquement depuis l'interface — garantie
     * défensive au niveau base, jamais sollicitée en usage normal.
     *
     * `UNIQUE(organization_id, id)` ajoutée dès maintenant : cible de la future FK composite
     * `appointments.contract_id` (Phase 7, non créée ici).
     */
    public function up(): void
    {
        Schema::create('contracts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('customer_id');
            $table->foreignId('service_id');
            $table->string('title');
            $table->decimal('unit_price', 12, 2);
            $table->decimal('tax_rate', 5, 2);
            $table->char('currency', 3);
            $table->string('status')->default('active');
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['organization_id', 'id']);
            $table->index(['organization_id', 'status']);

            $table->foreign(['organization_id', 'customer_id'])
                ->references(['organization_id', 'id'])
                ->on('customers')
                ->restrictOnDelete();

            $table->foreign(['organization_id', 'service_id'])
                ->references(['organization_id', 'id'])
                ->on('services')
                ->restrictOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE contracts ADD CONSTRAINT contracts_status_check CHECK (status IN ('active', 'paused', 'ended', 'cancelled'))");
            DB::statement('ALTER TABLE contracts ADD CONSTRAINT contracts_unit_price_check CHECK (unit_price >= 0)');
            DB::statement('ALTER TABLE contracts ADD CONSTRAINT contracts_tax_rate_check CHECK (tax_rate >= 0)');
            DB::statement('ALTER TABLE contracts ADD CONSTRAINT contracts_end_date_check CHECK (end_date IS NULL OR end_date >= start_date)');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contracts');
    }
};
