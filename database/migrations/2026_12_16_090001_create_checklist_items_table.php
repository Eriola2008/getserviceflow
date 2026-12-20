<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Phase 8 : éléments d'une checklist (libellé + ordre). Remplacés intégralement (suppression
     * puis recréation) à chaque modification de la checklist parente — sans conséquence sur
     * l'historique des rapports déjà soumis, qui ne référencent jamais `checklist_items` par FK
     * mais conservent une copie figée (`appointment_reports.checklist_snapshot`).
     */
    public function up(): void
    {
        Schema::create('checklist_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('checklist_id');
            $table->string('label');
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();

            $table->index(['organization_id', 'checklist_id']);

            $table->foreign(['organization_id', 'checklist_id'])
                ->references(['organization_id', 'id'])
                ->on('checklists')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('checklist_items');
    }
};
