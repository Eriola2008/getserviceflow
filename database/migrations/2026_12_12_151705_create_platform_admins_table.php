<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Table entièrement indépendante de `users`/`organization_members` : un Platform Admin
     * possède ses propres identifiants (04_SECURITY_AND_PERMISSIONS.md §4 — séparation stricte,
     * aucun partage d'identité avec les comptes organisationnels).
     */
    public function up(): void
    {
        Schema::create('platform_admins', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->string('status')->default('active');
            $table->rememberToken();
            $table->timestamps();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE platform_admins ADD CONSTRAINT platform_admins_status_check CHECK (status IN ('active', 'suspended'))");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('platform_admins');
    }
};
