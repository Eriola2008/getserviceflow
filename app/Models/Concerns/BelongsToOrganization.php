<?php

namespace App\Models\Concerns;

use App\Models\Organization;
use App\Models\Scopes\OrganizationScope;
use App\Support\TenantContext;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * À utiliser sur tout modèle à portée d'organisation. NE DOIT JAMAIS être utilisé sur
 * `OrganizationMember` : ce modèle sert justement à résoudre le TenantContext, et lui appliquer
 * ce même scope créerait une dépendance circulaire (impossible de déterminer l'organisation
 * active en interrogeant une table déjà filtrée par l'organisation active — voir Décision 3).
 */
trait BelongsToOrganization
{
    public static function bootBelongsToOrganization(): void
    {
        static::addGlobalScope(new OrganizationScope);

        static::creating(function ($model): void {
            if ($model->organization_id !== null) {
                return;
            }

            /** @var TenantContext $context */
            $context = app(TenantContext::class);

            if (! $context->hasContext() || $context->isSystemContext()) {
                throw new \RuntimeException(
                    static::class.' : impossible de créer un enregistrement sans organization_id explicite hors d\'un contexte tenant résolu.'
                );
            }

            $model->organization_id = $context->organizationId();
        });
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function getQualifiedOrganizationColumn(): string
    {
        return $this->qualifyColumn('organization_id');
    }
}
