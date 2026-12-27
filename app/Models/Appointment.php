<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use App\Enums\PaymentCollectionMethod;
use App\Enums\PaymentTiming;
use App\Enums\PriceAdjustmentStatus;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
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
        'adjusted_price',
        'adjustment_reason',
        'price_adjusted_by',
        'price_adjusted_at',
        'price_adjustment_status',
        'price_adjustment_decline_reason',
        'price_adjustment_reviewed_by',
        'price_adjustment_reviewed_at',
        'payment_collection_method',
        'payment_timing',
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
            'adjusted_price' => 'decimal:2',
            'price_adjusted_at' => 'datetime',
            'price_adjustment_status' => PriceAdjustmentStatus::class,
            'price_adjustment_reviewed_at' => 'datetime',
            'payment_collection_method' => PaymentCollectionMethod::class,
            'payment_timing' => PaymentTiming::class,
        ];
    }

    public function hasPendingPriceAdjustment(): bool
    {
        return $this->price_adjustment_status === PriceAdjustmentStatus::Pending;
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

    public function internalMessages(): HasMany
    {
        return $this->hasMany(AppointmentInternalMessage::class)->oldest('created_at');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    /**
     * Flux de paiement complet (2026-12-27) : inverse de `AppointmentRequest::appointment()` —
     * `null` pour une mission créée directement par l'organisation, jamais issue d'une demande
     * client. Sert uniquement au calcul additif de `JobJourneyStep`, jamais à la logique métier.
     */
    public function appointmentRequest(): HasOne
    {
        return $this->hasOne(AppointmentRequest::class);
    }

    public function priceAdjustedBy(): BelongsTo
    {
        return $this->belongsTo(OrganizationMember::class, 'price_adjusted_by');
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
