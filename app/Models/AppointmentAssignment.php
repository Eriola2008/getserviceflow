<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AppointmentAssignment extends Model
{
    use BelongsToOrganization, HasFactory;

    /**
     * Pas de SoftDeletes ni d'`updated_at` : absents du schéma littéral (comme
     * `contract_schedules` en Phase 6) — une affectation n'a pas d'historique propre à conserver,
     * elle est créée ou supprimée directement ; l'historique du rendez-vous lui-même vit dans
     * `appointment_status_history`.
     */
    public const UPDATED_AT = null;

    protected $fillable = [
        'appointment_id',
        'organization_member_id',
        'assigned_at',
    ];

    protected function casts(): array
    {
        return [
            'assigned_at' => 'datetime',
        ];
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function organizationMember(): BelongsTo
    {
        return $this->belongsTo(OrganizationMember::class);
    }
}
