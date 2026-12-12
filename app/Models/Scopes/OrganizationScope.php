<?php

namespace App\Models\Scopes;

use App\Support\TenantContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

/**
 * Global Scope fail-closed : si aucun TenantContext valide n'est disponible, la requête ne doit
 * jamais retourner de données appartenant à une organisation — sous aucun prétexte (04_SECURITY_
 * AND_PERMISSIONS.md principe 2 : refus par défaut). Le mode système explicite (TenantContext::
 * runAsSystem) est la seule échappatoire, et elle est locale à un callback, jamais globale.
 */
class OrganizationScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        /** @var TenantContext $context */
        $context = app(TenantContext::class);

        if ($context->isSystemContext()) {
            // Échappatoire explicite et auditée : aucune contrainte tenant appliquée pour cette requête.
            return;
        }

        if ($context->hasContext()) {
            $builder->where($model->getQualifiedOrganizationColumn(), $context->organizationId());

            return;
        }

        // Fail-closed : aucun contexte résolu -> aucune donnée tenant-aware retournée.
        $builder->whereRaw('1 = 0');
    }
}
