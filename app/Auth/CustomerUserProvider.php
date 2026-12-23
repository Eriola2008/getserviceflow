<?php

namespace App\Auth;

use App\Support\TenantContext;
use Illuminate\Auth\EloquentUserProvider;
use Illuminate\Contracts\Auth\Authenticatable;

/**
 * `Customer` applique `BelongsToOrganization` (voir le modèle) comme tout autre modèle tenant,
 * donc son Global Scope fail-closed bloque n'importe quelle requête tant qu'aucun TenantContext
 * n'est résolu — exactement la situation d'un client qui n'est PAS ENCORE authentifié (login) ou
 * dont la requête courante n'a pas encore traversé `ResolveClientTenantContext` (résolution de
 * session sur les requêtes suivantes, voir le guard `customer` dans `config/auth.php`). Sans ce
 * provider, aucun client ne pourrait jamais se connecter ni rester connecté. `runAsSystem()` ici
 * reste sûr : ces trois méthodes ne font jamais que retrouver UNE ligne précise par identifiant/
 * e-mail/jeton — jamais lister des données métier inter-organisations.
 */
class CustomerUserProvider extends EloquentUserProvider
{
    public function retrieveById($identifier): ?Authenticatable
    {
        return app(TenantContext::class)->runAsSystem(fn () => parent::retrieveById($identifier));
    }

    public function retrieveByToken($identifier, #[\SensitiveParameter] $token): ?Authenticatable
    {
        return app(TenantContext::class)->runAsSystem(fn () => parent::retrieveByToken($identifier, $token));
    }

    public function retrieveByCredentials(#[\SensitiveParameter] array $credentials): ?Authenticatable
    {
        return app(TenantContext::class)->runAsSystem(fn () => parent::retrieveByCredentials($credentials));
    }
}
