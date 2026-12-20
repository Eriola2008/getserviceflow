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
     * 03_DATABASE_SCHEMA.md §5. Colonne `unit` du schéma d'origine volontairement absente :
     * jamais reprise dans la liste des champs V1 validés (06_BUSINESS_LOGIC.md §6.1,
     * 07_UI_UX_SPECIFICATIONS.md §8.2, décision Phase 6 point 3) — confirmé explicitement,
     * réintroductible uniquement si un besoin réel est validé, jamais par anticipation
     * (DEVELOPMENT_RULES.md règle 14).
     *
     * `currency` (décision Phase 6 point A) : pré-remplie depuis `organizations.currency` au
     * moment de la création (logique applicative, pas de valeur par défaut au niveau colonne —
     * la devise de l'organisation peut changer après coup sans que cela doive affecter un service
     * déjà créé).
     *
     * `UNIQUE(organization_id, id)` ajoutée dès maintenant (03_DATABASE_SCHEMA.md §15, correction
     * Phase 6) : cible de la FK composite `contracts.service_id`.
     */
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('default_price', 12, 2);
            $table->decimal('default_tax_rate', 5, 2)->default(0);
            $table->char('currency', 3);
            $table->unsignedInteger('estimated_duration_minutes');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['organization_id', 'id']);
            $table->index(['organization_id', 'is_active']);
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE services ADD CONSTRAINT services_default_price_check CHECK (default_price >= 0)');
            DB::statement('ALTER TABLE services ADD CONSTRAINT services_default_tax_rate_check CHECK (default_tax_rate >= 0)');
            DB::statement('ALTER TABLE services ADD CONSTRAINT services_estimated_duration_minutes_check CHECK (estimated_duration_minutes > 0)');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
