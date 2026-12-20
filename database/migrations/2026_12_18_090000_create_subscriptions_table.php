<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Mission Paddle (autorisation explicite, préparation pré-Phase 10) : une ligne par
     * organisation cliente de ServiceFlow (le SaaS lui-même, jamais une facture émise par une
     * organisation à SES clients — aucun rapport avec `invoices`/`payments` de la Phase 9).
     * `paddle_subscription_id` nullable : une organisation sans abonnement (statut `none`) n'en a
     * pas encore. Jamais de montant/devise stockés ici — Paddle reste l'autorité unique sur la
     * facturation, les taxes et la conversion monétaire (décision mission : « ne développe pas un
     * système indépendant de conversion monétaire »).
     */
    public function up(): void
    {
        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->unique()->constrained('organizations')->cascadeOnDelete();
            $table->string('paddle_subscription_id')->nullable()->unique();
            $table->string('paddle_customer_id')->nullable();
            $table->string('status')->default('none');
            $table->string('price_id')->nullable();
            $table->timestampTz('current_period_end')->nullable();
            $table->timestamps();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE subscriptions ADD CONSTRAINT subscriptions_status_check CHECK (status IN ('none', 'active', 'past_due', 'paused', 'canceled'))");
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
    }
};
