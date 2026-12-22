<?php

namespace App\Models;

use App\Enums\OrganizationRole;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Volontairement SANS le trait BelongsToOrganization (ni son Global Scope) : ce modèle sert à
 * résoudre le TenantContext lui-même (Décision 3). Toute requête sur cette table doit filtrer
 * explicitement par organization_id ou par user_id selon le besoin — jamais via un scope
 * automatique qui dépendrait d'un contexte pas encore déterminé.
 */
class OrganizationMember extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'user_id',
        'role',
        'job_title',
        'status',
        'plan_limit_suspended_at',
        'joined_at',
    ];

    protected function casts(): array
    {
        return [
            'role' => OrganizationRole::class,
            'joined_at' => 'datetime',
            'plan_limit_suspended_at' => 'datetime',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Phase 7 : les interventions auxquelles ce collaborateur est affecté. Sans `BelongsToOrganization`
     * ici (voir note de classe) — tout appelant qui a besoin d'un résultat scopé à une organisation
     * précise doit filtrer explicitement, cette relation ne le fait pas automatiquement.
     */
    public function appointmentAssignments(): HasMany
    {
        return $this->hasMany(AppointmentAssignment::class);
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Suspendu automatiquement par une rétrogradation de formule (`SyncEmployeeAccessWithPlanLimit`),
     * jamais par une désactivation manuelle de l'owner/manager — seuls ces membres-là sont
     * réactivés automatiquement lors d'un upgrade.
     */
    public function isPlanLimitSuspended(): bool
    {
        return $this->status === 'suspended' && $this->plan_limit_suspended_at !== null;
    }

    public function isOwner(): bool
    {
        return $this->role === OrganizationRole::Owner;
    }
}
