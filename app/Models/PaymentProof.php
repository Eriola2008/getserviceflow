<?php

namespace App\Models;

use App\Enums\PaymentMethod;
use App\Enums\PaymentProofStatus;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Lot 8c (2026-12-25) : preuve de paiement manuel soumise par un client (portail, avec photo) ou
 * un employé déclarant des espèces reçues sur sa mission (Lot 3, sans photo). Jamais une source
 * de vérité financière à elle seule : seule la validation explicite d'un owner/manager
 * (`ValidatePaymentProof`) crée le `Payment` réel et fait passer la facture à `paid`.
 */
class PaymentProof extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $fillable = [
        'invoice_id',
        'submitted_by_customer_id',
        'submitted_by_member_id',
        'amount',
        'paid_at',
        'payment_method',
        'payment_reference',
        'photo_disk',
        'photo_path',
        'photo_mime_type',
        'status',
        'invoice_status_before',
        'reviewed_by',
        'reviewed_at',
        'decline_reason',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'paid_at' => 'date',
            'payment_method' => PaymentMethod::class,
            'status' => PaymentProofStatus::class,
            'reviewed_at' => 'datetime',
        ];
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function submittedByCustomer(): BelongsTo
    {
        return $this->belongsTo(Customer::class, 'submitted_by_customer_id');
    }

    public function submittedByMember(): BelongsTo
    {
        return $this->belongsTo(OrganizationMember::class, 'submitted_by_member_id');
    }

    public function reviewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function hasPhoto(): bool
    {
        return $this->photo_path !== null;
    }
}
