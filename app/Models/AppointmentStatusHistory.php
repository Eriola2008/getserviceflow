<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Table d'historique immuable (comme `ActivityLog`) : jamais modifiée ni supprimée après coup.
 */
class AppointmentStatusHistory extends Model
{
    use BelongsToOrganization, HasFactory;

    /**
     * Eloquent pluraliserait `AppointmentStatusHistory` en `appointment_status_histories`
     * (pluriel irrégulier de « history ») — la table réelle suit le nom exact du schéma,
     * `appointment_status_history` (singulier), détecté par échec d'insertion en vérification.
     */
    protected $table = 'appointment_status_history';

    public const UPDATED_AT = null;

    protected $fillable = [
        'appointment_id',
        'old_status',
        'new_status',
        'changed_by',
        'comment',
    ];

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function changedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
