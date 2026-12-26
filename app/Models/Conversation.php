<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Messagerie directe (2026-12-26) : un fil 1:1 entre UN client et UN membre précis de
 * l'organisation (owner/manager/employé) — jamais partagé entre plusieurs membres, jamais lié à
 * une mission précise (voir note de migration).
 */
class Conversation extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $fillable = [
        'customer_id',
        'organization_member_id',
        'customer_last_read_at',
        'staff_last_read_at',
        'last_message_at',
    ];

    protected function casts(): array
    {
        return [
            'customer_last_read_at' => 'datetime',
            'staff_last_read_at' => 'datetime',
            'last_message_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function organizationMember(): BelongsTo
    {
        return $this->belongsTo(OrganizationMember::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(ConversationMessage::class);
    }

    public function unreadCountForCustomer(): int
    {
        return $this->messages()
            ->where('sender_type', 'staff')
            ->when(
                $this->customer_last_read_at !== null,
                fn ($query) => $query->where('created_at', '>', $this->customer_last_read_at),
            )
            ->count();
    }

    public function unreadCountForStaff(): int
    {
        return $this->messages()
            ->where('sender_type', 'customer')
            ->when(
                $this->staff_last_read_at !== null,
                fn ($query) => $query->where('created_at', '>', $this->staff_last_read_at),
            )
            ->count();
    }
}
