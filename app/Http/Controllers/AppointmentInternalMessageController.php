<?php

namespace App\Http\Controllers;

use App\Actions\Appointments\PostInternalMessage;
use App\Models\Appointment;
use App\Models\AppointmentInternalMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Lot 5 (2026-12-25) : messagerie interne à l'équipe, jamais exposée au client (aucune route
 * `Client\*` équivalente). Même garde de confidentialité des fichiers que les photos
 * d'intervention : `showVoice()` est la SEULE façon d'obtenir les octets d'une note vocale,
 * toujours derrière une Policy, jamais d'URL publique/`storage:link`.
 */
class AppointmentInternalMessageController extends Controller
{
    public function store(Request $request, int $appointment, PostInternalMessage $action): RedirectResponse
    {
        $appointmentModel = Appointment::findOrFail($appointment);

        Gate::authorize('create', [AppointmentInternalMessage::class, $appointmentModel]);

        $validated = $request->validate([
            'body' => ['nullable', 'string', 'max:2000'],
            // `video/webm`/`video/mp4`/`audio/x-wav` ajoutés à dessein (même correctif que
            // `ClientAppointmentRequestController::store()`) : un conteneur audio-only produit
            // par `MediaRecorder` sur mobile est fréquemment détecté par `finfo` comme
            // `video/webm`/`video/mp4`, jamais `audio/*` — et un `.wav` authentique (repli "Upload
            // an audio file") est parfois détecté `audio/x-wav`, jamais `audio/wav`.
            'voice' => ['nullable', 'file', 'mimetypes:audio/webm,audio/mp4,audio/x-m4a,audio/mpeg,audio/ogg,audio/wav,audio/x-wav,video/webm,video/mp4', 'max:10240'],
            'voice_duration_seconds' => ['nullable', 'integer', 'min:0', 'max:3600'],
        ]);

        abort_if(($validated['body'] ?? null) === null && $request->file('voice') === null, 422, 'A message needs text or a voice note.');

        $action->handle(
            $appointmentModel,
            $request->user(),
            $validated['body'] ?? null,
            $request->file('voice'),
            $validated['voice_duration_seconds'] ?? null,
        );

        return back();
    }

    public function showVoice(int $appointment, int $message): StreamedResponse
    {
        $appointmentModel = Appointment::findOrFail($appointment);

        Gate::authorize('viewAny', [AppointmentInternalMessage::class, $appointmentModel]);

        $message = AppointmentInternalMessage::where('appointment_id', $appointmentModel->id)->findOrFail($message);

        abort_unless($message->hasVoiceNote(), 404);

        return Storage::disk($message->voice_disk)->response($message->voice_path, null, [
            'Content-Type' => $message->voice_mime_type,
        ]);
    }
}
