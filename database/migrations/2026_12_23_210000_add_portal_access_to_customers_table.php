<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Portail client (demande du porteur du projet, 2026-12-23) : un client peut désormais se
     * connecter lui-même (`/client/login`, garde d'authentification `customer` distincte de
     * `web`) pour suivre SES propres rendez-vous/contrats/factures — jamais le tableau de bord
     * propriétaire, jamais les autres clients. `password` reste `null` tant que le propriétaire
     * n'a pas explicitement donné cet accès (case "Give customer access", voir
     * `CreateCustomer`/`UpdateCustomer`) : un client créé avant cette fonctionnalité, ou jamais
     * activé, ne peut simplement pas se connecter (`Auth::attempt` échoue sur un hash `null`).
     */
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->string('password')->nullable()->after('email');
            $table->rememberToken()->after('password');
        });
    }

    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->dropColumn(['password', 'remember_token']);
        });
    }
};
