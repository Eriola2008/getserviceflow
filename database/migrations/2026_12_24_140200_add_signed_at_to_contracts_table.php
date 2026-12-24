<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Owner request, 2026-12-24: lets a customer acknowledge/accept a contract from the client
     * portal ("Sign" button). This is a simple acceptance timestamp, never a cryptographic/legal
     * e-signature (no signature image, IP/audit trail, or third-party e-sign provider involved) —
     * deliberately out of scope here, flagged for a real e-signature integration later if needed.
     */
    public function up(): void
    {
        Schema::table('contracts', function (Blueprint $table) {
            $table->timestamp('signed_at')->nullable()->after('notes');
        });
    }

    public function down(): void
    {
        Schema::table('contracts', function (Blueprint $table) {
            $table->dropColumn('signed_at');
        });
    }
};
