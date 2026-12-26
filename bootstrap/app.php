<?php

use App\Http\Middleware\EnsureAccountIsActive;
use App\Http\Middleware\EnsureCustomerJoinAccepted;
use App\Http\Middleware\EnsureOrganizationIsActive;
use App\Http\Middleware\EnsureSubscriptionAllowsWrites;
use App\Http\Middleware\EnsureSubscriptionPlanChosen;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\ResolveClientTenantContext;
use App\Http\Middleware\ResolveOrganizationContext;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use Symfony\Component\HttpFoundation\Request as SymfonyRequest;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function (): void {
            Route::middleware('web')
                ->group(__DIR__.'/../routes/admin.php');
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Railway (comme Heroku/Vercel) termine le TLS sur son propre edge et transmet la requête
        // en HTTP interne avec un en-tête `X-Forwarded-Proto: https` — sans ceci, Laravel croit
        // chaque requête non sécurisée (`$request->isSecure()` renvoie `false`), ce qui casse le
        // flag `Secure` des cookies de session et peut générer des URLs `http://` dans les
        // réponses. L'adresse IP du edge Railway n'est pas fixe/documentée publiquement (contrairement
        // à un reverse proxy interne connu), donc on fait confiance à `*` plutôt qu'à une liste
        // d'IP — standard pour ce type de PaaS.
        $middleware->trustProxies(at: '*', headers: SymfonyRequest::HEADER_X_FORWARDED_FOR
            | SymfonyRequest::HEADER_X_FORWARDED_HOST
            | SymfonyRequest::HEADER_X_FORWARDED_PORT
            | SymfonyRequest::HEADER_X_FORWARDED_PROTO
            | SymfonyRequest::HEADER_X_FORWARDED_AWS_ELB);

        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        // Appel serveur-à-serveur (Paddle -> ServiceFlow) : aucun jeton CSRF Laravel n'est jamais
        // envoyé par Paddle. L'authenticité est garantie par la vérification de signature
        // (`VerifyPaddleWebhookSignature`), jamais par ce jeton — même principe que tout autre
        // webhook externe.
        $middleware->validateCsrfTokens(except: ['paddle/webhook']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Pile tenant, non appliquée globalement : à utiliser explicitement sur les futures
        // routes organisationnelles (04_SECURITY_AND_PERMISSIONS.md §7.1). Alias groupé
        // disponible dès maintenant : ->middleware('tenant').
        $middleware->alias([
            'tenant.resolve' => ResolveOrganizationContext::class,
            'tenant.active' => EnsureOrganizationIsActive::class,
            'account.active' => EnsureAccountIsActive::class,
            // Correction explicite (audit permissions, Partie 2.1) : formule obligatoirement
            // choisie avant tout accès au reste du produit — voir la classe.
            'subscription.plan.required' => EnsureSubscriptionPlanChosen::class,
            // Portail client (voir config/auth.php, guard 'customer') : résout le contexte tenant
            // à partir du Customer connecté lui-même, jamais d'une session organisationnelle
            // propriétaire/équipe.
            'tenant.client' => ResolveClientTenantContext::class,
            // Auto-inscription client + choix d'entreprise (2026-12-26) : voir la classe.
            'customer.join-accepted' => EnsureCustomerJoinAccepted::class,
        ]);

        $middleware->appendToGroup('tenant', [
            EnsureSubscriptionPlanChosen::class,
            ResolveOrganizationContext::class,
            EnsureOrganizationIsActive::class,
            EnsureAccountIsActive::class,
            // Essai expiré / abonnement non actif (mission de finalisation, Partie 2.3-2.4) :
            // bloque uniquement les verbes d'écriture, jamais la consultation — voir la classe.
            EnsureSubscriptionAllowsWrites::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Incident Railway (2026-12-24) : un échec d'envoi (SMTP, API Brevo down, etc.) ne
        // remonte, par défaut, jamais à un message propre — une 500 brute pour l'utilisateur
        // (ex. "mot de passe oublié"), là où le véritable problème est une panne d'infrastructure
        // mail, jamais une erreur de saisie de sa part. Journalisé en entier (`Log::error`, jamais
        // juste le message) pour un diagnostic réel ; `back()` plutôt qu'une vue dédiée puisque
        // le formulaire d'origine affiche déjà `errors.email` (mot de passe oublié, invitation),
        // même mécanisme Inertia que n'importe quelle erreur de validation classique.
        $exceptions->render(function (TransportExceptionInterface $exception, Request $request) {
            Log::error('Mail transport failure', [
                'exception' => $exception,
                'url' => $request->fullUrl(),
            ]);

            $message = 'We could not send this email right now. Please try again in a moment.';

            if ($request->expectsJson()) {
                return response()->json(['message' => $message], 500);
            }

            return back()->withErrors(['email' => $message])->withInput();
        });
    })->create();
