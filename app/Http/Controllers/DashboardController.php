<?php

namespace App\Http\Controllers;

use App\Enums\InvitationStatus;
use App\Models\ActivityLog;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * N'affiche que des données réellement disponibles aujourd'hui (membres, invitations, activité) —
 * aucun indicateur métier (chiffre d'affaires, rendez-vous...) tant que les modules correspondants
 * (Phases 4+ de IMPLEMENTATION_ROADMAP.md) ne sont pas implémentés.
 */
class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $organization = $request->user()->activeOrganization();

        // Jamais de prop `organization` ici : la page lit l'organisation active depuis la prop
        // partagée globale (HandleInertiaRequests), seule source — la renvoyer localement
        // l'écraserait silencieusement (même nom de clé) et perdrait `role`/`canManageCollaborators`,
        // cassant la navigation (lien Collaborateurs) sur cette page précisément.
        if ($organization === null) {
            return Inertia::render('dashboard');
        }

        $membersCount = OrganizationMember::query()
            ->where('organization_id', $organization->id)
            ->where('status', 'active')
            ->count();

        $pendingInvitationsCount = OrganizationInvitation::query()
            ->where('status', InvitationStatus::Pending)
            ->count();

        $recentActivity = ActivityLog::query()
            ->forOrganization($organization->id)
            ->with('user:id,name')
            ->latest()
            ->limit(8)
            ->get();

        return Inertia::render('dashboard', [
            'stats' => [
                'members_count' => $membersCount,
                'pending_invitations_count' => $pendingInvitationsCount,
            ],
            'recentActivity' => $recentActivity,
        ]);
    }
}
