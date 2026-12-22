<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * `RenewSubscription::handle()` n'a aucune protection contre un double appel pour la même
     * transaction Paddle (il prolonge `current_period_end` à chaque appel, sans condition) —
     * désormais nécessaire car une transaction peut être appliquée par DEUX chemins distincts
     * (`ProcessPaddleWebhookEvent` sur livraison du webhook, ET `BillingController::success()` qui
     * vérifie directement via l'API Paddle au retour de checkout, utile en local où Paddle ne
     * peut pas livrer de webhook vers 127.0.0.1). Cette colonne retient l'ID de la DERNIÈRE
     * transaction Paddle appliquée : si les deux chemins traitent la même transaction (webhook
     * arrivant après coup, ou rafraîchissement de la page de succès), la seconde application est
     * ignorée plutôt que de prolonger l'abonnement deux fois pour un seul paiement.
     */
    public function up(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->string('last_renewal_transaction_id')->nullable()->after('price_id');
        });
    }

    public function down(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropColumn('last_renewal_transaction_id');
        });
    }
};
