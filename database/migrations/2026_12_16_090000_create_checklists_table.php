<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Phase 8 (autorisation explicite du 2026-12-15) : catalogue de checklists réutilisables,
     * éventuellement liées à un service (`03_DATABASE_SCHEMA.md` §7). Même patron que `services` :
     * jamais de suppression physique depuis l'application (uniquement `is_active`), `SoftDeletes`
     * conservée en infrastructure défensive mais sans route `destroy` exposée.
     *
     * `UNIQUE(organization_id, id)` ajoutée dès maintenant : cible de la FK composite
     * `appointment_reports.checklist_id`.
     */
    public function up(): void
    {
        Schema::create('checklists', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('service_id')->nullable();
            $table->string('name');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['organization_id', 'id']);
            $table->index(['organization_id', 'is_active']);

            $table->foreign(['organization_id', 'service_id'])
                ->references(['organization_id', 'id'])
                ->on('services')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('checklists');
    }
};
