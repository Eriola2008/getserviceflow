<?php

namespace App\Console\Commands;

use App\Enums\InvitationStatus;
use App\Models\OrganizationInvitation;
use App\Support\TenantContext;
use Illuminate\Console\Command;

/**
 * Mécanisme d'expiration "automatique" (en complément de la vérification live à l'acceptation,
 * 04_SECURITY_AND_PERMISSIONS.md §9). Opère nécessairement hors contexte tenant (toutes
 * organisations confondues) : échappatoire système explicite et bornée à cette seule commande.
 */
class ExpireOrganizationInvitations extends Command
{
    protected $signature = 'organizations:expire-invitations';

    protected $description = 'Marque comme expirées les invitations en attente dont la date limite est dépassée.';

    public function handle(TenantContext $tenantContext): int
    {
        $count = $tenantContext->runAsSystem(
            fn () => OrganizationInvitation::query()
                ->pending()
                ->where('expires_at', '<=', now())
                ->update(['status' => InvitationStatus::Expired])
        );

        $this->info("{$count} invitation(s) marquée(s) comme expirée(s).");

        return self::SUCCESS;
    }
}
