<?php

namespace App\Models;

use App\Enums\InvoiceStatus;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Invoice extends Model
{
    use BelongsToOrganization, HasFactory, SoftDeletes;

    protected $fillable = [
        'customer_id',
        'appointment_id',
        'contract_id',
        'invoice_number',
        'status',
        'issue_date',
        'due_date',
        'subtotal',
        'tax_amount',
        'total_amount',
        'currency',
        'notes',
        'created_by',
        'issued_at',
        'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => InvoiceStatus::class,
            'issue_date' => 'date',
            'due_date' => 'date',
            'subtotal' => 'decimal:2',
            'tax_amount' => 'decimal:2',
            'total_amount' => 'decimal:2',
            'issued_at' => 'datetime',
            'sent_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function contract(): BelongsTo
    {
        return $this->belongsTo(Contract::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class)->orderBy('position');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function paymentProofs(): HasMany
    {
        return $this->hasMany(PaymentProof::class);
    }

    /**
     * Jamais stocké (décision Phase 9, `03_DATABASE_SCHEMA.md` §8) : somme des paiements valides
     * comparée au total de la facture. Normalisé à 2 décimales via `bcadd` : `sum()` renvoie une
     * représentation dépendante du pilote (ex. `'50'` sous SQLite contre `'50.00'` sous PostgreSQL
     * pour une colonne `NUMERIC`), jamais fiable telle quelle pour l'affichage ou `bccomp`.
     */
    public function amountPaid(): string
    {
        return bcadd((string) $this->payments()->sum('amount'), '0', 2);
    }

    public function balanceDue(): string
    {
        return bcsub((string) $this->total_amount, $this->amountPaid(), 2);
    }

    /**
     * `overdue` et `partially_paid` sont des indicateurs calculés, jamais `invoices.status`
     * (décision Phase 9).
     */
    public function isOverdue(): bool
    {
        return $this->due_date !== null
            && $this->due_date->isPast()
            && ! in_array($this->status, [InvoiceStatus::Paid, InvoiceStatus::Cancelled], true);
    }

    public function isPartiallyPaid(): bool
    {
        $paid = $this->amountPaid();

        return $paid !== '0.00' && bccomp($paid, (string) $this->total_amount, 2) < 0;
    }

    public function isTerminal(): bool
    {
        return $this->status->isTerminal();
    }
}
