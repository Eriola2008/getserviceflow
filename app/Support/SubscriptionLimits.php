<?php

namespace App\Support;

use App\Exceptions\Subscriptions\AppointmentLimitExceededException;
use App\Exceptions\Subscriptions\EmployeeLimitExceededException;
use App\Models\Appointment;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;

/**
 * Mission de finalisation, Partie 2.4 : limites des formules STARTER/GROWTH/PRO appliquées côté
 * serveur. Chaque méthode suppose que l'appelant a déjà verrouillé la ligne `organizations`
 * concernée dans la MÊME transaction (`Organization::query()->whereKey($id)->lockForUpdate()`,
 * même convention que `CreateCustomer`/`IssueInvoice`) — sans ce verrou, deux requêtes
 * concurrentes pourraient toutes les deux compter sous la limite puis toutes les deux insérer,
 * dépassant la limite réelle.
 */
class SubscriptionLimits
{
    /**
     * Compte les membres actifs ET les invitations en attente : une organisation ne doit pas
     * pouvoir dépasser sa limite en accumulant des invitations non encore acceptées.
     */
    public function assertCanAddEmployee(Organization $organization): void
    {
        $subscription = $organization->subscription;
        $limit = $subscription?->employeeLimit();

        if ($limit === null) {
            return; // Illimité (Pro), ou aucun accès réel — l'accès lui-même est vérifié ailleurs.
        }

        if ($this->employeesUsed($organization) >= $limit) {
            throw new EmployeeLimitExceededException($subscription->effectivePlan(), $limit);
        }
    }

    /**
     * Correction explicite (bug de limite d'employés signalé) : UNE SEULE source de vérité pour
     * le nombre d'employés "utilisés" — exposée publiquement (Dashboard, page Équipe) avec
     * EXACTEMENT le même calcul que celui qui bloque réellement une invitation/réactivation
     * ci-dessus, jamais un second comptage susceptible de diverger.
     */
    public function employeesUsed(Organization $organization): int
    {
        return OrganizationMember::query()
            ->where('organization_id', $organization->id)
            ->where('status', 'active')
            ->count()
            + OrganizationInvitation::query()
                ->where('organization_id', $organization->id)
                ->pending()
                ->count();
    }

    /**
     * Compte TOUTES les interventions créées dans le mois civil en cours pour cette organisation,
     * y compris annulées/supprimées (`withTrashed`) : annuler une intervention ne doit jamais
     * permettre de contourner artificiellement la limite (mission, Partie 2.4).
     *
     * Simplification assumée : la période de facturation réelle Paddle (ancrée à la date de
     * souscription) n'existe pas encore pendant l'essai ; le mois civil est utilisé de façon
     * cohérente avec `DashboardController::index()` (« revenus de ce mois-ci »), plutôt que
     * d'introduire une deuxième notion de période.
     */
    public function assertCanCreateAppointment(Organization $organization): void
    {
        $subscription = $organization->subscription;
        $limit = $subscription?->appointmentsPerMonthLimit();

        if ($limit === null) {
            return;
        }

        if ($this->appointmentsThisMonth($organization) >= $limit) {
            throw new AppointmentLimitExceededException($subscription->effectivePlan(), $limit);
        }
    }

    /**
     * Variante non bloquante, pour un appelant qui n'a pas de réponse HTTP à renvoyer (génération
     * automatique d'interventions depuis un contrat récurrent, `GenerateAppointmentsFromContract`)
     * — jamais de création silencieusement illimitée là non plus : au lieu de lever une exception,
     * l'appelant arrête simplement d'en générer de nouvelles pour cette organisation une fois la
     * limite atteinte.
     */
    public function hasReachedAppointmentLimit(Organization $organization): bool
    {
        $limit = $organization->subscription?->appointmentsPerMonthLimit();

        return $limit !== null && $this->appointmentsThisMonth($organization) >= $limit;
    }

    /**
     * Exposée publiquement (dashboard propriétaire, mission de finalisation) : affichage du
     * nombre de missions déjà utilisées ce mois, même règle de comptage que les méthodes
     * d'application de la limite ci-dessus — jamais un second calcul qui pourrait diverger.
     */
    public function appointmentsThisMonth(Organization $organization): int
    {
        return Appointment::withTrashed()
            ->where('organization_id', $organization->id)
            ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
            ->count();
    }
}
