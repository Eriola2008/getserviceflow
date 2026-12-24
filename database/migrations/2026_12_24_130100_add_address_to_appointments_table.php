<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Owner request, 2026-12-24: the job form now asks for an address explicitly rather than
     * silently assuming the customer's address on file always matches where the job happens
     * (a customer can have jobs at more than one property). Nullable: falls back to
     * `customer.address` wherever a job's address is displayed, never a forced re-entry of data
     * already on the customer record for the common case.
     */
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->string('address')->nullable()->after('description');
        });
    }

    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->dropColumn('address');
        });
    }
};
