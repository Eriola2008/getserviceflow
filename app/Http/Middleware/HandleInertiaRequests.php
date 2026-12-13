<?php

namespace App\Http\Middleware;

use App\Models\OrganizationMember;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            // Source UNIQUE des informations d'organisation active pour toute l'interface
            // (sidebar, en-têtes de page, etc.) — les contrôleurs de pages ne doivent jamais
            // renvoyer une prop nommée `organization` : Inertia fusionnerait silencieusement leur
            // valeur locale par-dessus celle-ci (même nom de clé), et toute page qui le ferait
            // sans inclure `role`/`canManageCollaborators` casserait la navigation partout où
            // cette prop partagée est utilisée. Les pages ayant besoin de données étendues
            // (ex. l'édition de l'organisation) utilisent un nom de prop distinct
            // (`organizationDetails`), jamais `organization`.
            //
            // Closure : résolu au moment où Inertia construit la réponse, donc après le
            // middleware `tenant`/`tenant.resolve` de la route (qui s'exécute après ce middleware
            // global). Une valeur directe (non différée) verrait toujours un TenantContext non
            // résolu.
            'organization' => fn () => $this->activeOrganizationProp($request),
        ];
    }

    /**
     * @return array{id: int, name: string, role: string|null, canManageCollaborators: bool}|null
     */
    private function activeOrganizationProp(Request $request): ?array
    {
        $user = $request->user();

        if (! $user instanceof User) {
            return null;
        }

        $organization = $user->activeOrganization();

        if ($organization === null) {
            return null;
        }

        return [
            'id' => $organization->id,
            'name' => $organization->name,
            'role' => $user->roleInActiveOrganization()?->value,
            // Même Policy que celle qui protège réellement /organization/collaborators : la
            // sidebar ne doit jamais ré-implémenter cette règle en dur côté client.
            'canManageCollaborators' => $user->can('viewAny', OrganizationMember::class),
        ];
    }
}
