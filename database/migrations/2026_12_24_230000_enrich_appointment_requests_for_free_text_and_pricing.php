<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Lot 2 (rework, 2026-12-25, autorisation explicite) : le client n'est plus limité au catalogue
 * de services de l'entreprise — `service_id` devient optionnel, `title` (obligatoire) et
 * l'existant `notes` (déjà libre) portent ce qu'il veut faire faire en texte libre. Négociation de
 * prix à un seul tour (`proposed_price` du client, `final_price` fixé par owner/manager) : tant
 * que le client n'a pas explicitement accepté `final_price`, aucune mission n'est créée (voir le
 * nouveau statut `awaiting_price_acceptance` dans `AppointmentRequestStatus`). `offered_start_at`/
 * `offered_member_id` portent la date/l'employé que l'owner/manager a en tête pour cette offre —
 * jamais appliqués à une vraie `Appointment` avant l'acceptation du client.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->string('title')->nullable()->after('customer_id');
            $table->decimal('proposed_price', 10, 2)->nullable()->after('notes');
            $table->decimal('final_price', 10, 2)->nullable()->after('proposed_price');
            $table->foreignId('price_set_by')->nullable()->after('final_price')->constrained('users')->nullOnDelete();
            $table->timestamp('price_set_at')->nullable()->after('price_set_by');
            $table->timestamp('offered_start_at')->nullable()->after('price_set_at');
            $table->foreignId('offered_member_id')->nullable()->after('offered_start_at')->constrained('organization_members')->nullOnDelete();
            $table->string('payment_collection_method')->nullable()->after('offered_member_id');
            $table->text('decline_reason')->nullable()->after('payment_collection_method');
            $table->string('voice_disk')->nullable()->after('decline_reason');
            $table->string('voice_path')->nullable()->after('voice_disk');
            $table->unsignedInteger('voice_duration_seconds')->nullable()->after('voice_path');
            $table->string('voice_mime_type')->nullable()->after('voice_duration_seconds');
        });

        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->foreignId('service_id')->nullable()->change();
        });

        // Requis par la FK composite de `appointment_request_photos` (Lot 2) :
        // (organization_id, appointment_request_id) référence (organization_id, id) ici — même
        // patron que `appointments`/`appointment_photos`, qui a cette même contrainte unique
        // depuis sa création.
        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->unique(['organization_id', 'id']);
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE appointment_requests ADD CONSTRAINT appointment_requests_payment_collection_method_check CHECK (payment_collection_method IS NULL OR payment_collection_method IN ('cash_to_employee', 'pay_directly'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE appointment_requests DROP CONSTRAINT IF EXISTS appointment_requests_payment_collection_method_check');
        }

        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->dropUnique(['organization_id', 'id']);
        });

        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->foreignId('service_id')->nullable(false)->change();
        });

        Schema::table('appointment_requests', function (Blueprint $table) {
            $table->dropConstrainedForeignId('price_set_by');
            $table->dropConstrainedForeignId('offered_member_id');
            $table->dropColumn([
                'title',
                'proposed_price',
                'final_price',
                'price_set_at',
                'offered_start_at',
                'payment_collection_method',
                'decline_reason',
                'voice_disk',
                'voice_path',
                'voice_duration_seconds',
                'voice_mime_type',
            ]);
        });
    }
};
