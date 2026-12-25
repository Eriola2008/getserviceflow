<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 2 (rework, 2026-12-25) : photos jointes par le client à sa demande de service — table
 * séparée de `appointment_photos` (avant/après, propres à une mission déjà créée), jamais rendue
 * polymorphique : une demande n'est pas encore une mission, et ne le devient peut-être jamais
 * (refusée). Même patron de défense en profondeur (FK composite organization_id+
 * appointment_request_id) que `appointment_photos`/`payment_proofs`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointment_request_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('appointment_request_id');
            $table->string('disk')->default('local');
            $table->string('path');
            $table->string('original_filename');
            $table->string('mime_type');
            $table->timestamp('created_at')->useCurrent();

            $table->index(['organization_id', 'appointment_request_id']);

            $table->foreign(['organization_id', 'appointment_request_id'])
                ->references(['organization_id', 'id'])
                ->on('appointment_requests')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointment_request_photos');
    }
};
