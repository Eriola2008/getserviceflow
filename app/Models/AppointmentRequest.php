<?php

namespace App\Models;

use App\Enums\AppointmentRequestStatus;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AppointmentRequest extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $fillable = [
        'customer_id',
        'service_id',
        'requested_start_at',
        'notes',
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

    public function isPending(): bool
    {
        return $this->status === AppointmentRequestStatus::Pending;
    }
}
