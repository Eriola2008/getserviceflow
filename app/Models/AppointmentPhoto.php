<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AppointmentPhoto extends Model
{
    use BelongsToOrganization, HasFactory;

    /**
     * Immuable une fois créée, à une seule exception près (Phase 8) : `appointment_report_id` peut
     * être renseigné après coup lorsqu'une photo prise pendant l'intervention (avant toute
     * soumission de rapport) est rattachée à un rapport — jamais via une route dédiée, uniquement
     * par `CreateAppointmentReport` au moment de la soumission. Tout le reste (contenu, chemin,
     * auteur) ne change jamais — comme `AppointmentAssignment`.
     */
    public const UPDATED_AT = null;

    protected $fillable = [
        'appointment_id',
        'appointment_report_id',
        'photo_type',
        'uploaded_by',
        'disk',
        'path',
        'original_filename',
        'mime_type',
        'size_bytes',
    ];

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function report(): BelongsTo
    {
        return $this->belongsTo(AppointmentReport::class, 'appointment_report_id');
    }

    public function uploadedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
