<?php

namespace App\Http\Requests\Appointments;

use App\Models\AppointmentPhoto;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * `authorize()` renvoie `true` : la Policy (`AppointmentPhotoPolicy::create`) a besoin de
 * l'intervention résolue manuellement par le contrôleur (même convention que
 * `AssignAppointmentRequest`/`UpdateAppointmentRequest` — jamais de liaison de route implicite).
 */
class StoreAppointmentPhotoRequest extends FormRequest
{
    /**
     * Bornes V1 volontairement simples (pas de quota par organisation, hors périmètre) : au plus
     * 10 fichiers par dépôt, 8 Mo par fichier. Plafond total par intervention relevé à 60
     * (retour terrain, 2026-12-26 : Avant/Après n'ont plus de limite de un seul — un canapé sous
     * tous les angles, un tapis, un matelas... ce plafond reste un garde-fou contre l'abus,
     * jamais un plafond pratique pour un usage normal).
     */
    public const MAX_FILES_PER_UPLOAD = 10;

    public const MAX_FILE_SIZE_KB = 8192;

    public const MAX_PHOTOS_PER_APPOINTMENT = 60;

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
            // Photos Avant/Après illimitées (retour terrain, 2026-12-26) : un dépôt typé
            // (`photo_type` renseigné) reste à un seul fichier à la fois — l'employé reprend
            // l'appareil photo à chaque déclenchement, jamais plusieurs fichiers choisis d'un
            // coup depuis une galerie — mais peut être appelé autant de fois que nécessaire,
            // plus aucune contrainte `UNIQUE` en base ni vérification de doublon ci-dessous. Un
            // dépôt générique (`photo_type` absent) garde le comportement existant (jusqu'à 10
            // fichiers).
            'photo_type' => ['nullable', Rule::in(['before', 'after'])],
            'photos' => [
                'required',
                'array',
                'min:1',
                $this->filled('photo_type') ? 'max:1' : 'max:'.self::MAX_FILES_PER_UPLOAD,
            ],
            'photos.*' => [
                'required',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp,heic,heif',
                'max:'.self::MAX_FILE_SIZE_KB,
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'photos.max' => 'You cannot upload more than '.self::MAX_FILES_PER_UPLOAD.' photos at a time.',
            'photos.*.image' => 'Each file must be an image (jpg, png, webp, heic).',
            'photos.*.max' => 'Each photo must be at most '.(self::MAX_FILE_SIZE_KB / 1024).' MB.',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $appointment = $this->route('appointment');
            $incoming = count($this->file('photos', []));

            $existing = AppointmentPhoto::where('appointment_id', $appointment)->count();

            if ($existing + $incoming > self::MAX_PHOTOS_PER_APPOINTMENT) {
                $validator->errors()->add(
                    'photos',
                    "This appointment already has {$existing} photo(s) — the total limit of ".self::MAX_PHOTOS_PER_APPOINTMENT.' would be exceeded.',
                );
            }

            // Retour terrain (2026-12-26) : plus de vérification de doublon ici — Avant/Après
            // acceptent désormais autant de photos que nécessaire (voir note de classe), la
            // seule borne restant le plafond total ci-dessus.
        });
    }
}
