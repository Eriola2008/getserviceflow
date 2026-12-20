<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Append-only (Phase 8, décision B) : aucune route `update`/`destroy` ne doit jamais exister pour
 * ce modèle. Une correction crée une nouvelle ligne reliée via `correctsReport()`/`corrections()`,
 * jamais une modification en place.
 */
class AppointmentReport extends Model
{
    use BelongsToOrganization, HasFactory;

    public const UPDATED_AT = null;

    protected $fillable = [
        'appointment_id',
        'checklist_id',
        'corrects_report_id',
        'submitted_by',
        'notes',
        'checklist_snapshot',
        'checklist_answers',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'checklist_snapshot' => 'array',
            'checklist_answers' => 'array',
            'submitted_at' => 'datetime',
        ];
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function checklist(): BelongsTo
    {
        return $this->belongsTo(Checklist::class);
    }

    public function submittedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    /**
     * Le rapport que CE rapport corrige (null si c'est un rapport initial).
     */
    public function correctsReport(): BelongsTo
    {
        return $this->belongsTo(AppointmentReport::class, 'corrects_report_id');
    }

    /**
     * Les corrections ultérieures de CE rapport (peut y en avoir plusieurs au fil du temps).
     */
    public function corrections(): HasMany
    {
        return $this->hasMany(AppointmentReport::class, 'corrects_report_id');
    }

    public function photos(): HasMany
    {
        return $this->hasMany(AppointmentPhoto::class);
    }
}
