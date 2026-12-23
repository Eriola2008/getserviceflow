<?php

namespace App\Providers;

use App\Auth\CustomerUserProvider;
use App\Notifications\WelcomeNotification;
use App\Support\TenantContext;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Middleware\Authenticate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(TenantContext::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureTenantGates();
        $this->configureAuthEvents();
        $this->configureCustomerAuthProvider();
        $this->configureAuthRedirects();
    }

    /**
     * Sans ceci, `Authenticate::redirectTo()` renvoie `null` et le handler d'exceptions par
     * défaut de Laravel retombe sur `route('login')` EN DUR (la page de connexion propriétaire)
     * pour n'importe quel guard non authentifié — y compris `customer`. Un client déconnecté
     * atterrirait alors sur le formulaire de connexion propriétaire au lieu du sien
     * (`/client/login`), ce qui est à la fois trompeur et jamais ce qui a été demandé.
     */
    protected function configureAuthRedirects(): void
    {
        Authenticate::redirectUsing(fn (Request $request) => $request->is('client', 'client/*')
            ? route('client.login')
            : route('login'));
    }

    /**
     * `Customer` (portail client) applique le même Global Scope fail-closed que tout autre modèle
     * tenant (`BelongsToOrganization`) — sans ce provider dédié, le guard `customer` ne pourrait
     * jamais retrouver un client ni au login ni sur les requêtes suivantes. Voir
     * `App\Auth\CustomerUserProvider` pour le détail.
     */
    protected function configureCustomerAuthProvider(): void
    {
        Auth::provider('customer_tenant_aware', fn ($app, array $config) => new CustomerUserProvider(
            $app['hash'],
            $config['model'],
        ));
    }

    /**
     * `Registered` est déjà écouté par le framework pour envoyer l'e-mail de vérification natif
     * (`MustVerifyEmail`, voir `WelcomeNotification`) — ce listener ajoute UNIQUEMENT la
     * notification in-app de bienvenue, jamais un second e-mail redondant.
     */
    protected function configureAuthEvents(): void
    {
        Event::listen(Registered::class, function (Registered $event): void {
            $event->user->notify(new WelcomeNotification);
        });
    }

    /**
     * Gates globaux RBAC (04_SECURITY_AND_PERMISSIONS.md §7.3).
     */
    protected function configureTenantGates(): void
    {
        Gate::define('manage-organization', fn ($user) => $user->roleInActiveOrganization()?->value === 'owner');

        Gate::define('manage-financials', fn ($user) => in_array(
            $user->roleInActiveOrganization()?->value,
            ['owner', 'manager'],
            true,
        ));
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
