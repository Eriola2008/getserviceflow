<?php

namespace App\Http\Requests\OrganizationInvitations;

use App\Enums\OrganizationRole;
use App\Models\OrganizationInvitation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOrganizationInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', OrganizationInvitation::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'email', 'max:255'],
            // owner est volontairement exclu : seule l'attribution automatique au créateur de
            // l'organisation permet ce rôle (04_SECURITY_AND_PERMISSIONS.md §9).
            'role' => ['required', Rule::in([OrganizationRole::Manager->value, OrganizationRole::Employee->value])],
        ];
    }
}
