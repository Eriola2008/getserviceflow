<?php

namespace App\Http\Requests\Organizations;

use DateTimeZone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Mêmes champs que UpdateOrganizationRequest : exactement ceux du schéma `organizations`
 * (03_DATABASE_SCHEMA.md §3). Aucun champ secteur/fiscal/abonnement — absents du schéma réel,
 * non implémentés (voir note d'écart dans IMPLEMENTATION_ROADMAP.md).
 *
 * `country_code`/`city`/`timezone` obligatoires à la création (exigence explicite : ServiceFlow
 * doit fonctionner pour des entreprises situées dans différents pays, et le fuseau horaire de
 * l'organisation détermine l'affichage des horaires de toutes ses missions — jamais celui du
 * serveur). `country_code` validé au format uniquement (`^[A-Z]{2}$`), même précédent que
 * `currency` (`^[A-Z]{3}$`) ailleurs dans ce projet — pas de liste ISO-3166 exhaustive côté
 * serveur. `timezone` validé contre la liste réelle des identifiants IANA connus de PHP
 * (`DateTimeZone::listIdentifiers()`), jamais une liste maintenue à la main.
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
            'city' => ['required', 'string', 'max:120'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'country_code' => ['required', 'string', 'regex:/^[A-Z]{2}$/'],
            'timezone' => ['required', 'string', Rule::in(DateTimeZone::listIdentifiers())],
            // ServiceFlow international (retour terrain d'Abiola, Partie 6) : devise de
            // l'organisation réellement dérivée du pays choisi (plus jamais un défaut fixe
            // "XOF" indépendant du pays, bug réel corrigé ici), même convention de validation
            // que `services.currency`/`invoices.currency` ailleurs dans ce projet (format
            // uniquement, pas de liste ISO 4217 exhaustive côté serveur). Jamais la devise de
            // l'abonnement ServiceFlow lui-même, qui reste exclusivement en USD via Paddle.
            'currency' => ['required', 'string', 'regex:/^[A-Z]{3}$/'],
        ];
    }
}
