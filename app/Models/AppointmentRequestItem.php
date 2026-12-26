<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Annuaire universel client (2026-12-26) : une ligne par article choisi dans une demande —
 * `icon`/`label` sont une copie figée au moment de la soumission (pas de FK vers une table de
 * catalogue), jamais modifiée ensuite — comme `AppointmentPhoto`.
 */
class AppointmentRequestItem extends Model
{
    use BelongsToOrganization, HasFactory;

    public const UPDATED_AT = null;

    protected $fillable = [
        'appointment_request_id',
        'icon',
        'label',
        'quantity',
        'is_custom',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'is_custom' => 'boolean',
        ];
    }

    public function appointmentRequest(): BelongsTo
    {
        return $this->belongsTo(AppointmentRequest::class);
    }
}
