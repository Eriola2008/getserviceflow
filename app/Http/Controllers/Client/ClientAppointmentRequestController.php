<?php

namespace App\Http\Controllers\Client;

use App\Actions\Appointments\CreateAppointment;
use App\Enums\AppointmentRequestStatus;
use App\Enums\PaymentCollectionMethod;
use App\Http\Controllers\Controller;
use App\Models\AppointmentRequest;
use App\Models\AppointmentRequestPhoto;
use App\Models\Service;
use App\Notifications\JobOfferRespondedNotification;
use App\Notifications\NewJobRequestNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Lot 2 (rework, 2026-12-25, autorisation explicite) : le client n'est plus limité au catalogue
 * de services de l'entreprise — `title`/`notes` (texte libre) portent ce qu'il veut faire faire,
 * `service_id` devient une simple étiquette optionnelle pour aider l'entreprise à trier, jamais
 * une contrainte. Le catalogue reste listé ici uniquement à titre d'inspiration (nom + icône),
 * jamais imposé — et plus jamais de prix affiché ici (retour terrain, 2026-12-26) : le prix est
 * toujours fixé après par l'équipe sur la demande elle-même.
 */
class ClientAppointmentRequestController extends Controller
{
    public function create(Request $request): Response
    {
        $customer = $request->user('customer');

        $search = trim((string) $request->query('q', ''));

        return Inertia::render('client/appointment-requests/create', [
            'services' => Service::query()
                ->where('is_active', true)
                ->visibleTo($customer)
                // `LOWER(...) LIKE` plutôt que `ilike` : se comporte identiquement sur PostgreSQL
                // (production) et SQLite (suite de tests par défaut, `ilike` n'y existe pas).
                ->when($search !== '', fn ($query) => $query->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($search).'%']))
                ->orderBy('name')
                ->get(['id', 'name', 'description', 'estimated_duration_minutes', 'icon']),
            'search' => $search,
            'preselectedServiceId' => $request->integer('service') ?: null,
            'customerAddress' => $customer->address,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $customer = $request->user('customer');

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'service_id' => [
                'nullable',
                'integer',
                Rule::exists('services', 'id')->where(
                    fn ($query) => $query->where('organization_id', $customer->organization_id)->where('is_active', true),
                ),
            ],
            'requested_start_at' => ['nullable', 'date', 'after:now'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'proposed_price' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'payment_collection_method' => ['required', Rule::enum(PaymentCollectionMethod::class)],
            'photos' => ['nullable', 'array', 'max:5'],
            'photos.*' => ['image', 'max:8192'],
            // Lot 5 (2026-12-25) : note vocale facultative, déposée alors que le catalogue n'est
            // pas imposé (AJOUT 2 A) — le client peut décrire son besoin à l'oral plutôt qu'à
            // l'écrit.
            //
            // Bug réel trouvé et corrigé (retour terrain, 2026-12-26) : l'enregistrement direct
            // (mobile) via `MediaRecorder` échouait systématiquement à l'envoi. `video/webm` et
            // `video/mp4` sont ajoutés ici à dessein — bien que le fichier soit purement audio, le
            // conteneur WebM/MP4 produit par `MediaRecorder` sur de nombreux navigateurs mobiles
            // (Chrome Android, Safari iOS) est régulièrement détecté par `finfo`/libmagic comme
            // `video/webm`/`video/mp4` (le conteneur ne distingue pas audio/vidéo sans inspection
            // profonde des pistes) — jamais `audio/webm`/`audio/mp4` comme on l'attendrait du
            // `Content-Type` envoyé par le navigateur, qui n'est jamais ce que vérifie la règle
            // `mimetypes` (toujours le type réel détecté côté serveur).
            //
            // `audio/x-wav` ajouté après un second bug réel trouvé en testant le repli "Upload an
            // audio file" (`voice-recorder.tsx`) : un `.wav` authentique est détecté par certaines
            // builds de libmagic comme `audio/x-wav` (alias historique), jamais `audio/wav` —
            // vérifié empiriquement ici, pas une supposition.
            'voice' => ['nullable', 'file', 'mimetypes:audio/webm,audio/mp4,audio/x-m4a,audio/mpeg,audio/ogg,audio/wav,audio/x-wav,video/webm,video/mp4', 'max:10240'],
            'voice_duration_seconds' => ['nullable', 'integer', 'min:0', 'max:3600'],
        ]);

        if (! empty($validated['service_id'])) {
            $service = Service::findOrFail($validated['service_id']);

            abort_unless($service->isVisibleToCustomer($customer), 403);
        }

        $disk = (string) config('filesystems.default');

        $appointmentRequest = DB::transaction(function () use ($customer, $validated, $disk, $request) {
            $voice = $request->file('voice');
            $voicePath = null;

            if ($voice !== null) {
                $voicePath = $voice->storeAs(
                    "appointment-request-voice-notes/{$customer->organization_id}",
                    Str::uuid()->toString().'.'.$voice->extension(),
                    $disk,
                );
            }

            $appointmentRequest = AppointmentRequest::create([
                'organization_id' => $customer->organization_id,
                'customer_id' => $customer->id,
                'service_id' => $validated['service_id'] ?? null,
                'title' => $validated['title'],
                'requested_start_at' => $validated['requested_start_at'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'proposed_price' => $validated['proposed_price'] ?? null,
                'payment_collection_method' => $validated['payment_collection_method'],
                'voice_disk' => $voice !== null ? $disk : null,
                'voice_path' => $voicePath,
                'voice_duration_seconds' => $validated['voice_duration_seconds'] ?? null,
                'voice_mime_type' => $voice?->getMimeType(),
            ]);

            foreach ($request->file('photos', []) as $photo) {
                $path = $photo->storeAs(
                    "appointment-requests/{$customer->organization_id}/{$appointmentRequest->id}",
                    Str::uuid()->toString().'.'.$photo->extension(),
                    $disk,
                );

                AppointmentRequestPhoto::create([
                    'appointment_request_id' => $appointmentRequest->id,
                    'disk' => $disk,
                    'path' => $path,
                    'original_filename' => Str::limit($photo->getClientOriginalName(), 255, ''),
                    'mime_type' => $photo->getMimeType(),
                ]);
            }

            return $appointmentRequest;
        });

        $appointmentRequest->organization->notifyOwnersAndManagers(new NewJobRequestNotification($appointmentRequest->load(['customer', 'service'])));

        Inertia::flash('toast', ['type' => 'success', 'message' => "Request sent — we'll confirm shortly."]);

        return to_route('client.appointments.index');
    }

    /**
     * Le client accepte l'offre ferme (prix + date/heure + employé pressenti) envoyée par
     * owner/manager — seul moment où la véritable `Appointment` est créée pour cette demande.
     * Négociation à un seul tour (AJOUT 2 B) : aucun retour en arrière possible, cette offre est la
     * seule qui pouvait être acceptée.
     */
    public function acceptOffer(Request $request, int $appointmentRequest, CreateAppointment $createAppointment): RedirectResponse
    {
        $customer = $request->user('customer');

        $appointmentRequest = $customer->appointmentRequests()->findOrFail($appointmentRequest);

        abort_unless($appointmentRequest->status === AppointmentRequestStatus::AwaitingPriceAcceptance, 409);

        // `offered_start_at` est stocké en UTC (voir `AppointmentRequestController::offerPrice()`).
        // `CreateAppointment` attend en retour une heure murale dans le fuseau de l'organisation
        // (même convention que le `<input type="datetime-local">` du formulaire owner) — jamais la
        // chaîne UTC brute, qui serait alors réinterprétée une seconde fois comme heure murale et
        // décalée à tort.
        $wallClockStart = $appointmentRequest->offered_start_at->copy()
            ->setTimezone($appointmentRequest->organization->timezone)
            ->format('Y-m-d H:i:s');

        $appointment = $createAppointment->handle($appointmentRequest->priceSetBy, [
            'customer_id' => $customer->id,
            'service_id' => $appointmentRequest->service_id,
            'title' => $appointmentRequest->title ?? $appointmentRequest->service?->name,
            'description' => $appointmentRequest->notes,
            'address' => $customer->address,
            'scheduled_start_at' => $wallClockStart,
            'organization_member_ids' => [$appointmentRequest->offered_member_id],
            'unit_price' => $appointmentRequest->final_price,
            'tax_rate' => 0,
            'currency' => $appointmentRequest->organization->currency,
            'payment_collection_method' => $appointmentRequest->payment_collection_method->value,
        ]);

        $appointmentRequest->update([
            'status' => AppointmentRequestStatus::Approved,
            'appointment_id' => $appointment->id,
            'reviewed_at' => now(),
        ]);

        $appointmentRequest->priceSetBy?->notify(new JobOfferRespondedNotification($appointmentRequest, true));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Offer accepted — the job is now scheduled.']);

        return to_route('client.appointments.show', $appointment);
    }

    /**
     * Le client refuse l'offre ferme — jamais de contre-offre côté client (AJOUT 2 B, un seul
     * tour). La demande reste consultable, mais ne peut plus progresser.
     */
    public function declineOffer(Request $request, int $appointmentRequest): RedirectResponse
    {
        $customer = $request->user('customer');

        $appointmentRequest = $customer->appointmentRequests()->findOrFail($appointmentRequest);

        abort_unless($appointmentRequest->status === AppointmentRequestStatus::AwaitingPriceAcceptance, 409);

        $appointmentRequest->update([
            'status' => AppointmentRequestStatus::Declined,
            'reviewed_at' => now(),
        ]);

        $appointmentRequest->priceSetBy?->notify(new JobOfferRespondedNotification($appointmentRequest, false));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Offer declined.']);

        return to_route('client.appointments.index');
    }
}
