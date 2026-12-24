<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Service targeting (owner request, 2026-12-24): a service is either visible to every
     * customer of the organization ('all', the default — matches today's behavior exactly, no
     * existing service becomes invisible by this migration) or restricted to a hand-picked set of
     * customers ('specific', tracked in the `customer_service` pivot below). Never a boolean here:
     * a third state would need a third column, an enum-backed string reads directly as intent.
     */
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('visibility')->default('all')->after('is_active');
        });

        Schema::create('customer_service', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->foreignId('service_id')->constrained('services')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['customer_id', 'service_id']);
            $table->index(['organization_id', 'service_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('customer_service');

        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn('visibility');
        });
    }
};
