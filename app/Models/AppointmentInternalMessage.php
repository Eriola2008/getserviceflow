<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Lot 5 (2026-12-25) : fil de messages INTERNE à l'équipe sur une mission — jamais exposé au
 * client (aucune route/contrôleur `Client\*` n'y touche, par construction, pas seulement par
 * filtrage). Texte et/ou note vocale.
 */
class AppointmentInternalMessage extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $fillable = [
        'appointment_id',
        'author_user_id',
        'author_name',
        'body',
        'voice_disk',
        'voice_path',
        'voice_duration_seconds',
        'voice_mime_type',
    ];

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_user_id');
    }

    public function hasVoiceNote(): bool
    {
        return $this->voice_path !== null;
    }
}
