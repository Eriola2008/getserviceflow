<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Phase 8 (autorisation explicite du 2026-12-15, décisions A/B/C) : rapport d'intervention
     * append-only — aucune route `update`/`destroy` n'existe côté application, cette table n'est
     * jamais modifiée après insertion. Pas de `report_photos` (décision D, voir migration
     * additive séparée sur `appointment_photos`).
     *
     * Pas de colonne `updated_at` (divergence volontaire du schéma littéral `03_DATABASE_SCHEMA.md`
     * §7 qui listait `timestamps` au pluriel) : même choix que `appointment_assignments`/
     * `appointment_status_history`/`appointment_photos` pour toute table conçue comme immuable —
     * une colonne qui ne peut jamais changer n'a pas besoin d'exister.
     *
     * `checklist_id`/`checklist_snapshot`/`checklist_answers` nullables : un rapport peut être
     * soumis sans checklist (notes/photos seules, décision C). `corrects_report_id` nullable,
     * auto-référencée : relie une correction au rapport qu'elle corrige, sans jamais le modifier.
     *
     * `UNIQUE(organization_id, id)` ajoutée dès maintenant : cible de la future FK composite
     * `appointment_photos.appointment_report_id` (migration additive séparée).
     */
    public function up(): void
    {
        Schema::create('appointment_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('appointment_id');
            $table->foreignId('checklist_id')->nullable();
            $table->foreignId('corrects_report_id')->nullable();
            $table->foreignId('submitted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->jsonb('checklist_snapshot')->nullable();
            $table->jsonb('checklist_answers')->nullable();
            $table->timestampTz('submitted_at');
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['organization_id', 'id']);
            $table->index(['organization_id', 'appointment_id']);

            $table->foreign(['organization_id', 'appointment_id'])
                ->references(['organization_id', 'id'])
                ->on('appointments')
                ->restrictOnDelete();

            $table->foreign(['organization_id', 'checklist_id'])
                ->references(['organization_id', 'id'])
                ->on('checklists')
                ->restrictOnDelete();

            $table->foreign(['organization_id', 'corrects_report_id'])
                ->references(['organization_id', 'id'])
                ->on('appointment_reports')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointment_reports');
    }
};
