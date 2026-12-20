<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Mission de finalisation, Partie 2.3 : essai gratuit de 14 jours automatique (statut
     * `trialing`, jamais déclenché par un webhook Paddle) et formule choisie (`plan`) — distincte
     * du statut Paddle (`status`). `trial_reminder_sent_at` évite un double envoi du rappel J-1
     * si la commande planifiée est relancée plusieurs fois le même jour.
     */
    public function up(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->string('plan')->nullable()->after('status');
            $table->timestampTz('trial_ends_at')->nullable()->after('current_period_end');
            $table->timestampTz('trial_reminder_sent_at')->nullable()->after('trial_ends_at');
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE subscriptions DROP CONSTRAINT subscriptions_status_check');
            DB::statement("ALTER TABLE subscriptions ADD CONSTRAINT subscriptions_status_check CHECK (status IN ('none', 'trialing', 'active', 'past_due', 'paused', 'canceled'))");
            DB::statement("ALTER TABLE subscriptions ADD CONSTRAINT subscriptions_plan_check CHECK (plan IS NULL OR plan IN ('starter', 'growth', 'pro'))");
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE subscriptions DROP CONSTRAINT IF EXISTS subscriptions_plan_check');
            DB::statement('ALTER TABLE subscriptions DROP CONSTRAINT IF EXISTS subscriptions_status_check');
            DB::statement("ALTER TABLE subscriptions ADD CONSTRAINT subscriptions_status_check CHECK (status IN ('none', 'active', 'past_due', 'paused', 'canceled'))");
        }

        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropColumn(['plan', 'trial_ends_at', 'trial_reminder_sent_at']);
        });
    }
};
