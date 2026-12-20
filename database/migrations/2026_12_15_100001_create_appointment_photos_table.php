<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Phase 7.1 (autorisation explicite du 2026-12-15) : photos attachées directement à une
     * intervention. Décision architecturale : `03_DATABASE_SCHEMA.md` §7 rattache les photos à un
     * `appointment_report` (`report_photos`, Phase 8, table `files` polymorphique non implémentée à
     * ce jour — `18_FILE_STORAGE_AND_DOCUMENT_MANAGEMENT.md` reste une spécification à élaborer,
     * non une base déjà construite). L'instruction explicite de cette phase demande une gestion de
     * photos opérationnelle dès maintenant, directement sur l'intervention. Cette table reste
     * volontairement autonome et minimale (ni versions, ni dossiers, ni quota, ni antivirus — hors
     * périmètre V1) ; elle sera réutilisée tel quel par Phase 8 plutôt que dupliquée sous
     * `report_photos` le moment venu.
     *
     * `path` ne contient jamais le nom de fichier original : généré côté serveur
     * (`UploadAppointmentPhotos`, UUID), jamais déductible ni consultable sans passer par le
     * contrôleur (disque `local`, privé — `config/filesystems.php`, jamais `public`).
     */
    public function up(): void
    {
        Schema::create('appointment_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('appointment_id');
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('disk')->default('local');
            $table->string('path');
            $table->string('original_filename');
            $table->string('mime_type');
            $table->unsignedInteger('size_bytes');
            $table->timestamp('created_at')->useCurrent();

            $table->index(['organization_id', 'appointment_id']);

            $table->foreign(['organization_id', 'appointment_id'])
                ->references(['organization_id', 'id'])
                ->on('appointments')
                ->cascadeOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointment_photos ADD CONSTRAINT appointment_photos_size_check CHECK (size_bytes > 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('appointment_photos');
    }
};
