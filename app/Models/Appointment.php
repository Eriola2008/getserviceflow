<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Appointment extends Model
{
    use BelongsToOrganization, HasFactory, SoftDeletes;

    protected $fillable = [
        'customer_id',
        'contract_id',
        'service_id',
        'title',
        'description',
        'address',
        'unit_price',
        'tax_rate',
        'currency',
        'scheduled_start_at',
        'scheduled_end_at',
        'started_at',
        'completed_at',
        'status',
        'cancellation_reason',
        'rescheduled_to_appointment_id',
        'created_by',
        'validated_at',
        'validated_by',
        'correction_reason',
    ];

    protected function casts(): array
    {
        return [
            'unit_price' => 'decimal:2',
            'tax_rate' => 'decimal:2',
            'status' => AppointmentStatus::class,
            'scheduled_start_at' => 'datetime',
            'scheduled_end_at' => 'datetime',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
            'validated_at' => 'datetime',
        ];
    }

    /**
     * Relations Eloquent simples (non composites) : correctes uniquement parce que `Customer`,
     * `Contract`, `Service` et `Appointment` appliquent tous `OrganizationScope`. L'isolation
     * réelle est garantie par les FK composites PostgreSQL et la validation des Form Requests,
     * jamais par ces relations seules (même principe que `Contract`, Phase 6).
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function contract(): BelongsTo
    {
        return $this->belongsTo(Contract::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Rendez-vous créé lors d'une reprogrammation (§7.8) — jamais soi-même, jamais obligatoire.
     */
    public function rescheduledToAppointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class, 'rescheduled_to_appointment_id');
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(AppointmentAssignment::class);
    }

    public function assignedMembers(): BelongsToMany
    {
        return $this->belongsToMany(
            OrganizationMember::class,
            'appointment_assignments',
        )->withPivot('assigned_at');
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany(AppointmentStatusHistory::class)->latest('created_at');
    }

    public function photos(): HasMany
    {
        return $this->hasMany(AppointmentPhoto::class)->latest('created_at');
    }

    public function reports(): HasMany
    {
        return $this->hasMany(AppointmentReport::class)->latest('submitted_at');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(AppointmentMessage::class)->oldest('created_at');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public function isTerminal(): bool
    {
        return $this->status->isTerminal();
    }

    /**
     * Durée réelle en minutes entre démarrage et complétion effectifs (jamais l'heure planifiée) —
     * `null` tant que l'intervention n'est pas terminée. Audit mission de finalisation, Phase C :
     * les données existaient déjà (`started_at`/`completed_at`), seul le calcul manquait.
     */
    public function actualDurationMinutes(): ?int
    {
        if ($this->started_at === null || $this->completed_at === null) {
            return null;
        }

        return $this->started_at->diffInMinutes($this->completed_at);
    }
}
