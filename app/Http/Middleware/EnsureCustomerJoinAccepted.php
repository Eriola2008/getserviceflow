<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Auto-inscription client + choix d'entreprise (demande du porteur du projet, 2026-12-26) : tant
 * que `join_status` est `pending` ou `declined`, le client ne doit rien pouvoir commander ni
 * consulter d'information métier de l'organisation (missions, factures, chat...) — renvoyé vers
 * `/client`, qui affiche alors l'écran de statut correspondant (`ClientDashboardController`,
 * seule source de cette page, jamais dupliquée ici). `join_status` à `NULL` (client historique,
 * créé par l'owner) ou `accepted` passe toujours sans blocage.
 */
class EnsureCustomerJoinAccepted
{
    public function handle(Request $request, Closure $next): Response
    {
        $customer = $request->user('customer');

        if ($customer !== null && ! $customer->hasAcceptedJoinRequest()) {
            return redirect()->route('client.dashboard');
        }

        return $next($request);
    }
}
