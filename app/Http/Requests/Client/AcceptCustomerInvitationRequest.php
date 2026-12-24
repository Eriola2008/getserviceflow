<?php

namespace App\Http\Requests\Client;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/**
 * Action publique (jamais de session active au moment de la soumission) : la validité du jeton
 * lui-même (existence, expiration, usage unique) est entièrement déléguée à
 * `ActivateCustomerPortalAccess`, jamais vérifiée ici.
 */
class AcceptCustomerInvitationRequest extends FormRequest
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
        return [
            'password' => ['required', 'confirmed', Password::defaults()],
        ];
    }
}
