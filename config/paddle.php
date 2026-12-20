<?php

return [
    /*
    |--------------------------------------------------------------------
    | Paddle Billing (Merchant of Record) — 3 formules (mission de finalisation, Partie 2)
    |--------------------------------------------------------------------
    |
    | Stripe est explicitement abandonné (décision mission) ; il n'a d'ailleurs jamais été
    | intégré dans ce code (vérifié par audit, aucune occurrence trouvée). Paddle gère les taxes
    | et la conversion monétaire selon sa propre configuration — jamais réimplémenté ici.
    |
    | `api_key` et `webhook_secret` sont des secrets SERVEUR uniquement, jamais exposés au
    | frontend. `client_side_token` est, par conception Paddle, un identifiant public sûr à
    | exposer (Paddle.js, limité au checkout/aperçu de prix) — seule valeur transmise à la page
    | de facturation React.
    |
    | Tant que `client_side_token`/les 3 `price_ids` ne sont pas tous renseignés, l'interface
    | affiche explicitement un parcours « prêt à configurer », jamais un bouton prétendant
    | déclencher un paiement réel (voir BillingController::index()).
    */

    'api_key' => env('PADDLE_API_KEY'),

    'client_side_token' => env('PADDLE_CLIENT_SIDE_TOKEN'),

    'webhook_secret' => env('PADDLE_WEBHOOK_SECRET'),

    'product_id' => env('PADDLE_PRODUCT_ID'),

    // Un Price Paddle distinct par formule (STARTER/GROWTH/PRO, toutes mensuelles — mission,
    // Partie 2.1). `ProcessPaddleWebhookEvent` fait le chemin inverse (price_id -> plan) à partir
    // de cette même table, jamais d'une correspondance dupliquée ailleurs.
    'price_ids' => [
        'starter' => env('PADDLE_PRICE_ID_STARTER'),
        'growth' => env('PADDLE_PRICE_ID_GROWTH'),
        'pro' => env('PADDLE_PRICE_ID_PRO'),
    ],

    // true (par défaut) tant que les clés ne sont pas des clés de production Paddle — aucun
    // paiement réel ne doit jamais être déclenché pendant les tests ou le développement.
    'sandbox' => env('PADDLE_SANDBOX', true),

    /*
    |--------------------------------------------------------------------
    | Devises internationales — recherche effectuée (mission de finalisation), PAS inventée
    |--------------------------------------------------------------------
    |
    | Paddle Billing ne règle (ne facture) PAS les abonnements en XOF, XAF, GNF, NGN ni GHS —
    | absentes de sa liste de devises de règlement réelle (vérifié : developer.paddle.com, liste
    | des pays/devises supportés). Ces pays restent des pays ACHETEURS supportés par Paddle, mais
    | facturés en USD (conversion/affichage Paddle au moment du checkout, jamais une facturation
    | FCFA/Naira/Cedi réelle). Ne JAMAIS créer de `price_id` dans ces devises : Paddle les
    | rejetterait, ou pire, laisserait croire à une facturation qui n'existe pas.
    |
    | EUR (France) et CAD (Canada) sont de VRAIES devises de règlement Paddle. Mais Paddle ne gère
    | PAS ça avec un `price_id` séparé par devise : un même Price Paddle (un seul `price_id` par
    | formule, DÉJÀ la structure ci-dessus, rien à changer côté code) accepte des
    | `unit_price_overrides` par pays/devise configurés DIRECTEMENT dans Paddle (dashboard ou API
    | `PATCH /prices/{id}`), que le checkout applique automatiquement selon le pays détecté du
    | client — jamais une configuration applicative ici.
    |
    | Reste à faire, côté compte Paddle réel (hors de portée de cet environnement, aucun accès
    | API) :
    |   - Formule Starter (`price_ids.starter`) : ajouter un `unit_price_override` pays=FR,
    |     devise=EUR, montant=17.50.
    |   - Formule Growth (`price_ids.growth`) : ajouter un `unit_price_override` pays=FR,
    |     devise=EUR, montant=45.
    |   - Formule Pro (`price_ids.pro`) : AUCUN prix de référence EUR fourni par la mission —
    |     décision commerciale nécessaire avant toute configuration Paddle.
    |   - Canada (CAD), toutes formules : AUCUN prix de référence fourni — décision commerciale
    |     nécessaire avant toute configuration Paddle (CAD est un vrai marché de règlement Paddle,
    |     contrairement aux devises africaines ci-dessus).
    |
    | `App\Enums\SubscriptionPlan::displayPriceFor()` reste la source des équivalents d'AFFICHAGE
    | (page tarifs, dashboard) dans les devises non réglables par Paddle — distinct et jamais
    | synchronisé automatiquement avec un `unit_price_override` Paddle réel.
    */
];
