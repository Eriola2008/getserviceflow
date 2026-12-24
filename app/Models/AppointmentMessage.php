<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AppointmentMessage extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $fillable = [
        'appointment_id',
        'author_type',
        'author_name',
        'body',
    ];

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function isFromCustomer(): bool
    {
        return $this->author_type === 'customer';
    }
}
