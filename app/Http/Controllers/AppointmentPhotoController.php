<?php

namespace App\Http\Controllers;

use App\Actions\Appointments\DeleteAppointmentPhoto;
use App\Actions\Appointments\UploadAppointmentPhotos;
use App\Http\Requests\Appointments\StoreAppointmentPhotoRequest;
use App\Models\Appointment;
use App\Models\AppointmentPhoto;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Jamais de route publique vers le fichier brut : `show()` est la SEULE façon d'obtenir les
 * octets d'une photo, systématiquement derrière `Gate::authorize('view', $photo)` — le disque
 * `local` (privé, `config/filesystems.php`) n'est jamais exposé via `storage:link`/URL publique.
 */
class AppointmentPhotoController extends Controller
{
    public function store(StoreAppointmentPhotoRequest $request, int $appointment, UploadAppointmentPhotos $action): RedirectResponse
    {
        $appointment = Appointment::findOrFail($appointment);

        Gate::authorize('create', [AppointmentPhoto::class, $appointment]);

        $action->handle($appointment, $request->file('photos'), $request->user(), $request->validated('photo_type'));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Photo(s) ajoutée(s).']);

        return back();
    }

    public function show(int $appointment, int $photo): StreamedResponse
    {
        $appointment = Appointment::findOrFail($appointment);
        $photo = AppointmentPhoto::where('appointment_id', $appointment->id)->findOrFail($photo);

        Gate::authorize('view', $photo);

        return Storage::disk($photo->disk)->response($photo->path, $photo->original_filename, [
            'Content-Type' => $photo->mime_type,
            'Content-Disposition' => 'inline; filename="'.addslashes($photo->original_filename).'"',
        ]);
    }

    public function destroy(Request $request, int $appointment, int $photo, DeleteAppointmentPhoto $action): RedirectResponse
    {
        $appointment = Appointment::findOrFail($appointment);
        $photo = AppointmentPhoto::where('appointment_id', $appointment->id)->findOrFail($photo);

        Gate::authorize('delete', $photo);

        $action->handle($photo, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Photo supprimée.']);

        return back();
    }
}
