<?php

use App\Http\Middleware\EnsureAccountIsActive;
use App\Http\Middleware\EnsureOrganizationIsActive;
use App\Http\Middleware\EnsureSubscriptionAllowsWrites;
use App\Http\Middleware\EnsureSubscriptionPlanChosen;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\ResolveClientTenantContext;
use App\Http\Middleware\ResolveOrganizationContext;
use Illuminate\Encryption\Encrypter;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Symfony\Component\HttpFoundation\Request as SymfonyRequest;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function (): void {
            Route::middleware('web')
                ->group(__DIR__.'/../routes/admin.php');

            // Diagnostic temporaire (incident Railway DB_HOST, 2026-12-23) : volontairement SANS
            // le groupe 'web' (pas de session/CSRF/cookies chiffrés) pour isoler strictement la
            // connexion DB, et avec son propre try/catch pour renvoyer l'erreur réelle quel que
            // soit APP_DEBUG — jamais de mot de passe dans la réponse. À retirer une fois
            // l'incident résolu.
            Route::get('/__diag', function () {
                $result = ['db_host' => env('DB_HOST'), 'db_port' => env('DB_PORT'), 'db_database' => env('DB_DATABASE')];

                try {
                    DB::connection()->getPdo();
                    $result['db_connection'] = 'OK';
                } catch (Throwable $e) {
                    $result['db_connection'] = 'FAILED';
                    $result['db_error'] = $e->getMessage();
                }

                try {
                    $result['app_key_set'] = ! empty(config('app.key'));
                    $result['encrypt_test'] = (new Encrypter(
                        base64_decode(substr(config('app.key'), 7)),
                        config('app.cipher'),
                    ))->encrypt('test') !== null ? 'OK' : 'FAILED';
                } catch (Throwable $e) {
                    $result['encrypt_test'] = 'FAILED: '.$e->getMessage();
                }

                return response()->json($result);
            });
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
    })->create();
