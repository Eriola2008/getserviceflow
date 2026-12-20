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
     * 03_DATABASE_SCHEMA.md §6. Table d'historique immuable : pas de `updated_at`, pas de
     * `deleted_at` (jamais modifiée ni supprimée, cohérent avec `activity_logs`). Porte les
     * horodatages/acteurs de chaque transition (confirmation, début, fin...) que
     * `06_BUSINESS_LOGIC.md` §7.3-7.5 demande sans qu'une colonne dédiée existe sur
     * `appointments` — `changed_by` + `created_at` de la ligne correspondante en tiennent lieu.
     */
    public function up(): void
    {
        Schema::create('appointment_status_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('appointment_id');
            $table->string('old_status')->nullable();
            $table->string('new_status');
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('comment')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['organization_id', 'appointment_id']);

            $table->foreign(['organization_id', 'appointment_id'])
                ->references(['organization_id', 'id'])
                ->on('appointments')
                ->cascadeOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE appointment_status_history ADD CONSTRAINT appointment_status_history_new_status_check CHECK (new_status IN ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'))");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('appointment_status_history');
    }
};
