<?php

namespace App\Http\Requests\Organizations;

use App\Enums\OrganizationRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Restriction volontaire : la cible ne peut jamais être `owner` par ce mécanisme générique de
 * changement de rôle. Aucun transfert de propriété n'est documenté dans
 * `04_SECURITY_AND_PERMISSIONS.md` §3 — la Policy OrganizationMemberPolicy::updateRole() autorise
 * techniquement un owner à promouvoir un autre membre owner, mais cette Form Request ferme ce
 * chemin en défense en profondeur (même pattern que StoreOrganizationInvitationRequest) tant
 * qu'un mécanisme dédié de transfert de propriété n'est pas explicitement spécifié et validé.
 */
class UpdateMemberRoleRequest extends FormRequest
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
            'role' => ['required', Rule::in([OrganizationRole::Manager->value, OrganizationRole::Employee->value])],
        ];
    }
}
