<?php

namespace App\Providers;

use App\Auth\CustomerUserProvider;
use App\Mail\Transport\BrevoApiTransport;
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
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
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
        $this->configureMailTransports();
    }

    /**
     * Incident Railway (2026-12-24) : le transport SMTP (`smtp-relay.brevo.com:2525`) expirait
     * systématiquement après ~61s — les hébergeurs cloud bloquent très souvent les ports SMTP
     * sortants, même vers un relais légitime. `'brevo'` ici est un transport Symfony Mailer
     * personnalisé (voir `App\Mail\Transport\BrevoApiTransport`) qui utilise l'API HTTP de Brevo
     * (port 443, jamais bloqué) à la place — même configuration `mail.mailers.brevo` que
     * n'importe quel autre mailer, juste un `transport` différent.
     */
    protected function configureMailTransports(): void
    {
        Mail::extend('brevo', fn (array $config) => new BrevoApiTransport($config['key']));
    }

    /**
     * Lien de connexion unique (2026-12-26) : toujours `route('login')`, quel que soit le chemin
     * — `/client/login` n'est plus une page distincte (elle redirige elle-même vers `/login`,
     * voir `ClientAuthController::create()`), donc y renvoyer ici ajouterait un redirect de plus
     * pour rien. Sans cette méthode du tout, `Authenticate::redirectTo()` renvoie `null` et le
     * handler d'exceptions par défaut de Laravel retombe sur `route('login')` EN DUR de toute
     * façon — gardée explicite ici pour que ce choix reste documenté, pas un oubli.
     */
    protected function configureAuthRedirects(): void
    {
        Authenticate::redirectUsing(fn (Request $request) => route('login'));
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
     * `WelcomeNotification` envoie désormais un e-mail réel en plus de la notification in-app
     * (la vérification d'e-mail native reste désactivée, voir `User`/`config/fortify.php`) — un
     * incident mail (SMTP, API Brevo down, etc.) attrapé ICI explicitement, jamais laissé
     * remonter : un e-mail de bienvenue qui échoue ne doit JAMAIS faire échouer l'inscription
     * elle-même (le compte est déjà créé à ce stade), contrairement à une 500 brute.
     */
    protected function configureAuthEvents(): void
    {
        Event::listen(Registered::class, function (Registered $event): void {
            try {
                $event->user->notify(new WelcomeNotification);
            } catch (\Throwable $exception) {
                Log::error('Welcome notification failed to send after registration', [
                    'exception' => $exception,
                    'user_id' => $event->user->id,
                ]);
            }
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
