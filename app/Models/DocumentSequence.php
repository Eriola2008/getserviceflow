<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;

class DocumentSequence extends Model
{
    use BelongsToOrganization;

    protected $fillable = [
        'document_type',
        'year',
        'current_number',
    ];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'current_number' => 'integer',
        ];
    }
}
