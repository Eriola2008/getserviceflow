<?php

namespace App\Support;

/**
 * Contexte tenant strictement limité à la requête courante (ou à l'exécution d'un job/commande).
 *
 * Résolu par ResolveOrganizationContext (middleware web), jamais par le client. Aucun état n'est
 * partagé entre requêtes : cette classe est liée au conteneur comme singleton, mais le conteneur
 * lui-même est recréé à chaque requête HTTP (modèle PHP-FPM / artisan serve standard de ce projet,
 * sans Octane). Les jobs en file d'attente et les commandes console démarrent toujours avec un
 * contexte vide et doivent le résoudre explicitement via runAsSystem()/forOrganization().
 */
class TenantContext
{
    private ?int $organizationId = null;

    private bool $resolved = false;

    private bool $system = false;

    /**
     * Fixe le contexte à une organisation précise, après validation explicite de l'appelant
     * (ex. le middleware a déjà vérifié que l'utilisateur est membre actif de cette organisation).
     */
    public function setOrganization(int $organizationId): void
    {
        $this->organizationId = $organizationId;
        $this->resolved = true;
        $this->system = false;
    }

    /**
     * Marque explicitement le contexte comme absent/ambigu. Les Global Scopes tenant-aware
     * doivent alors se fermer (fail-closed) et ne retourner aucune donnée.
     */
    public function markUnresolved(): void
    {
        $this->organizationId = null;
        $this->resolved = false;
        $this->system = false;
    }

    public function organizationId(): ?int
    {
        return $this->organizationId;
    }

    /**
     * Un contexte est "disponible" uniquement s'il a été explicitement résolu à une organisation
     * précise (jamais par défaut) ou si le mode système est actif.
     */
    public function hasContext(): bool
    {
        return $this->system || ($this->resolved && $this->organizationId !== null);
    }

    public function isSystemContext(): bool
    {
        return $this->system;
    }

    /**
     * Échappatoire explicite et auditée pour les opérations système qui doivent légitimement
     * traverser plusieurs organisations (jobs de maintenance, support Super Admin exceptionnel).
     * Ne désactive jamais la protection globalement : uniquement pour la durée de ce callback,
     * et restaurée même en cas d'exception.
     *
     * @template TReturn
     *
     * @param  callable(): TReturn  $callback
     * @return TReturn
     */
    public function runAsSystem(callable $callback): mixed
    {
        $previousOrganizationId = $this->organizationId;
        $previousResolved = $this->resolved;
        $previousSystem = $this->system;

        $this->system = true;

        try {
            return $callback();
        } finally {
            $this->organizationId = $previousOrganizationId;
            $this->resolved = $previousResolved;
            $this->system = $previousSystem;
        }
    }

    /**
     * Exécute un callback dans le contexte explicite d'une organisation précise — utilisé par les
     * jobs en file d'attente qui connaissent leur organisation cible (ex. génération d'un rapport
     * pour l'organisation X), sans pour autant activer le mode système (reste limité à cette seule
     * organisation, pas un contournement global).
     *
     * @template TReturn
     *
     * @param  callable(): TReturn  $callback
     * @return TReturn
     */
    public function forOrganization(int $organizationId, callable $callback): mixed
    {
        $previousOrganizationId = $this->organizationId;
        $previousResolved = $this->resolved;
        $previousSystem = $this->system;

        $this->setOrganization($organizationId);

        try {
            return $callback();
        } finally {
            $this->organizationId = $previousOrganizationId;
            $this->resolved = $previousResolved;
            $this->system = $previousSystem;
        }
    }
}
