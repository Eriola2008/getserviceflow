<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Trace append-only (jamais mise à jour ni supprimée) qu'une personne a consommé son unique essai
 * gratuit de 14 jours — ou a payé directement sans jamais avoir eu d'essai, voir
 * `App\Support\TrialEligibility`. Pas de `BelongsToOrganization` : cette ligne décrit une personne,
 * jamais une organisation (`organization_id` ici n'est qu'une information de traçabilité).
 */
class TrialConsumption extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'email',
        'organization_id',
        'source',
        'consumed_at',
    ];

    protected function casts(): array
    {
        return [
            'consumed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
