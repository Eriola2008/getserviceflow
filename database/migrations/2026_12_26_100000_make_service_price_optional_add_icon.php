<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Retour terrain (2026-12-26) : le prix d'une mission n'est jamais fixé à l'avance — il est
 * toujours négocié par l'équipe sur la demande elle-même (`AppointmentRequestController::
 * offerPrice()`), jamais imposé au moment de la création du service au catalogue. `default_price`/
 * `default_tax_rate` deviennent donc optionnels (restent utilisés comme pré-remplissage pratique
 * pour la création directe de mission par owner/manager, `CreateAppointment::handle()` retombe sur
 * 0 si absents — jamais affichés au client, qui ne voit plus que le nom/l'icône du service).
 *
 * `icon` : étiquette visuelle du service (clé parmi une liste fermée côté application, jamais une
 * valeur arbitraire — validée dans `StoreServiceRequest`/`UpdateServiceRequest`).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->decimal('default_price', 12, 2)->nullable()->change();
            $table->decimal('default_tax_rate', 5, 2)->nullable()->default(null)->change();
            $table->string('icon', 50)->nullable()->after('description');
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn('icon');
            $table->decimal('default_tax_rate', 5, 2)->default(0)->nullable(false)->change();
            $table->decimal('default_price', 12, 2)->nullable(false)->change();
        });
    }
};
