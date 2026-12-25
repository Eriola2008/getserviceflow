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

    // Legacy/optionnel : sert uniquement de repli pour `ProcessPaddleWebhookEvent`'s chemin
    // `subscription.*` historique (jamais emprunté par la page Billing actuelle, qui n'utilise
    // que les 9 `renewal_price_ids` ci-dessous). `paddle.ready` (BillingController::index()) ne
    // regarde jamais ces 3 clés — NE JAMAIS les ajouter à Railway pour faire fonctionner le
    // checkout, elles n'y sont pour rien.
    'price_ids' => [
        'starter' => env('PADDLE_PRICE_ID_STARTER'),
        'growth' => env('PADDLE_PRICE_ID_GROWTH'),
        'pro' => env('PADDLE_PRICE_ID_PRO'),
    ],

    // true (par défaut) tant que les clés ne sont pas des clés de production Paddle — aucun
    // paiement réel ne doit jamais être déclenché pendant les tests ou le développement.
    'sandbox' => env('PADDLE_SANDBOX', true),

    // Correction explicite (audit permissions, Partie 2.3) : abonnements successifs à durée
    // choisie (1/3/6 mois), PAS un abonnement Paddle récurrent (`price_ids` ci-dessus) — un prix
    // Paddle DISTINCT (transaction ponctuelle, jamais récurrent) par formule ET par durée, soit 9
    // `price_id` au total. `ProcessPaddleWebhookEvent` fait le chemin inverse (price_id ->
    // [plan, mois]) sur `transaction.completed`, jamais sur `subscription.*` — voir
    // `RenewSubscription` pour la règle d'ancrage de date appliquée une fois ce prix identifié.
    // Reste à créer côté compte Paddle réel (hors de portée de cet environnement) avant la Phase
    // Paddle proprement dite : 9 Prices ponctuels, jamais des Prices récurrents.
    'renewal_price_ids' => [
        'starter' => [
            1 => env('PADDLE_PRICE_ID_STARTER_1M'),
            3 => env('PADDLE_PRICE_ID_STARTER_3M'),
            6 => env('PADDLE_PRICE_ID_STARTER_6M'),
        ],
        'growth' => [
            1 => env('PADDLE_PRICE_ID_GROWTH_1M'),
            3 => env('PADDLE_PRICE_ID_GROWTH_3M'),
            6 => env('PADDLE_PRICE_ID_GROWTH_6M'),
        ],
        'pro' => [
            1 => env('PADDLE_PRICE_ID_PRO_1M'),
            3 => env('PADDLE_PRICE_ID_PRO_3M'),
            6 => env('PADDLE_PRICE_ID_PRO_6M'),
        ],
    ],

    /*
    |--------------------------------------------------------------------
    | Devises internationales — décision explicite (2026-12-22) : USD uniquement, partout
    |--------------------------------------------------------------------
    |
    | ServiceFlow vend dans le monde entier : les 3 formules sont facturées en USD pour TOUT
    | visiteur, quel que soit son pays — jamais un équivalent d'affichage en devise locale
    | (ancien `SubscriptionPlan::displayPriceFor()`, retiré). Paddle ne règle de toute façon pas
    | les abonnements en XOF/XAF/GNF/NGN/GHS (absentes de sa liste de devises de règlement réelle,
    | vérifié sur developer.paddle.com) — ces pays restent des pays ACHETEURS supportés par
    | Paddle, mais facturés en USD par construction, jamais une facturation FCFA/Naira/Cedi
    | réelle. Ne JAMAIS créer de `price_id` dans ces devises : Paddle les rejetterait, ou pire,
    | laisserait croire à une facturation qui n'existe pas.
    */
];
