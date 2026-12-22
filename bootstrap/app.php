<?php

use App\Http\Middleware\EnsureAccountIsActive;
use App\Http\Middleware\EnsureOrganizationIsActive;
use App\Http\Middleware\EnsureSubscriptionAllowsWrites;
use App\Http\Middleware\EnsureSubscriptionPlanChosen;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\ResolveOrganizationContext;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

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
