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

    /**
     * Correctif (mission auto-inscription client, 2026-12-26) : un même e-mail peut désormais
     * appartenir à plusieurs organisations différentes (self-registration + demande d'adhésion
     * par entreprise, chacune avec son propre mot de passe) — le comportement par défaut
     * d'`EloquentUserProvider` (un seul `->first()` par e-mail, mot de passe vérifié ensuite
     * contre CETTE seule ligne) échouerait à tort si la ligne récupérée en premier n'est pas
     * celle dont le mot de passe correspond. Ici, toutes les lignes correspondantes sont
     * récupérées puis chacune est vérifiée par mot de passe — jamais une liste de données
     * métier exposée, seule la ligne correcte (ou aucune) est retournée à l'appelant.
     */
    public function retrieveByCredentials(#[\SensitiveParameter] array $credentials): ?Authenticatable
    {
        return app(TenantContext::class)->runAsSystem(function () use ($credentials) {
            $plainPassword = $credentials['password'] ?? null;

            if ($plainPassword === null) {
                return null;
            }

            $query = $this->newModelQuery();

            foreach ($credentials as $key => $value) {
                if (str_contains($key, 'password')) {
                    continue;
                }

                $query->where($key, $value);
            }

            return $query->get()->first(
                fn (Authenticatable $customer) => $customer->getAuthPassword() !== null
                    && $this->hasher->check($plainPassword, $customer->getAuthPassword()),
            );
        });
    }
}
