<?php

namespace App\Http\Requests\OrganizationInvitations;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/**
 * Action publique (accessible sans session active) : la validité de l'invitation elle-même
 * (token, expiration, statut) est vérifiée par AcceptOrganizationInvitation, jamais ici. Seuls
 * les champs requis pour créer un compte, le cas échéant, sont validés.
 */
class AcceptOrganizationInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        if ($this->user()) {
            return [];
        }

        return [
            'name' => ['required', 'string', 'max:255'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ];
    }
}
