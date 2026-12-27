<?php

namespace App\Models;

use App\Enums\AppointmentRequestStatus;
use App\Enums\PaymentCollectionMethod;
use App\Enums\PaymentTiming;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AppointmentRequest extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $fillable = [
        'customer_id',
        'service_id',
        'title',
        'requested_start_at',
        'notes',
        'proposed_price',
        'final_price',
        'price_set_by',
        'price_set_at',
        'offered_start_at',
        'offered_member_id',
        'payment_collection_method',
        'payment_timing',
        'invoice_id',
        'decline_reason',
        'voice_disk',
        'voice_path',
        'voice_duration_seconds',
        'voice_mime_type',
        'status',
        'appointment_id',
        'reviewed_at',
    ];

    protected function casts(): array
    {
        return [
            'requested_start_at' => 'datetime',
            'status' => AppointmentRequestStatus::class,
            'reviewed_at' => 'datetime',
            'proposed_price' => 'decimal:2',
            'final_price' => 'decimal:2',
            'price_set_at' => 'datetime',
            'offered_start_at' => 'datetime',
            'payment_collection_method' => PaymentCollectionMethod::class,
            'payment_timing' => PaymentTiming::class,
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    /**
     * Lien court terme (flux de paiement complet, 2026-12-27) : renseigné dès la mise à prix
     * quand `payment_timing` est "avant le travail", le temps que le client paie — jamais une
     * seconde source de vérité durable, voir `ValidatePaymentProof` qui recopie vers
     * `appointment_id`/`invoices.appointment_id` dès paiement confirmé.
     */
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function photos(): HasMany
    {
        return $this->hasMany(AppointmentRequestPhoto::class);
    }

    /**
     * Annuaire universel client (2026-12-26) : les articles cochés (catalogue fixe) et/ou "Autre"
     * en texte libre composant cette demande — `title` reste renseigné (généré automatiquement à
     * partir de cette liste) pour tout le code d'affichage/notification existant qui le lit
     * encore, mais cette relation est la source réelle du détail.
     */
    public function items(): HasMany
    {
        return $this->hasMany(AppointmentRequestItem::class);
    }

    public function offeredMember(): BelongsTo
    {
        return $this->belongsTo(OrganizationMember::class, 'offered_member_id');
    }

    public function priceSetBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'price_set_by');
    }

    public function isPending(): bool
    {
        return $this->status === AppointmentRequestStatus::Pending;
    }

    public function hasVoiceNote(): bool
    {
        return $this->voice_path !== null;
    }
}
