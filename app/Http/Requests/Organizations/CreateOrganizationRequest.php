<?php

namespace App\Http\Requests\Organizations;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Mêmes champs que UpdateOrganizationRequest : exactement ceux du schéma `organizations`
 * (03_DATABASE_SCHEMA.md §3). Aucun champ secteur/fiscal/abonnement — absents du schéma réel,
 * non implémentés (voir note d'écart dans IMPLEMENTATION_ROADMAP.md).
 */
class CreateOrganizationRequest extends FormRequest
{
    public function authorize(): bool
    {
        // N'importe quel utilisateur authentifié et vérifié peut créer une organisation dont il
        // devient owner — l'architecture supporte explicitement la multi-appartenance (User a
        // plusieurs organization_members). Aucune restriction "une seule organisation par
        // utilisateur" n'est documentée.
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:120'],
            'postal_code' => ['nullable', 'string', 'max:20'],
        ];
    }
}
