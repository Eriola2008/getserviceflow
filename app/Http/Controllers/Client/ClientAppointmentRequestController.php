<?php

namespace App\Http\Controllers\Client;

use App\Actions\Appointments\CreateAppointment;
use App\Actions\Invoices\CancelInvoice;
use App\Enums\AppointmentRequestStatus;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentCollectionMethod;
use App\Enums\PaymentTiming;
use App\Enums\ServiceIcon;
use App\Http\Controllers\Controller;
use App\Models\AppointmentRequest;
use App\Models\AppointmentRequestItem;
use App\Models\AppointmentRequestPhoto;
use App\Notifications\JobOfferRespondedNotification;
use App\Notifications\NewJobRequestNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Annuaire universel client (demande explicite du porteur du projet, retour terrain, 2026-12-26,
 * remplace le pick-one-service du Lot 2) : le client coche plusieurs articles d'un annuaire FIXE
 * (`UNIVERSAL_CLEANING_CATALOG` côté frontend — jamais le catalogue propre à l'organisation,
 * jamais une requête serveur) avec une quantité chacun, plus un ou plusieurs "Autre" en texte
 * libre. `service_id` n'est plus jamais renseigné par ce flux (colonne conservée, nullable,
 * jamais de risque de migration sur les anciennes lignes). `title` reste calculé automatiquement
 * à partir des articles pour que tout le code existant qui le lit (liste owner, notifications)
 * continue de fonctionner sans changement — le détail réel vit dans `items()`.
 */
class ClientAppointmentRequestController extends Controller
{
    public function create(Request $request): Response
    {
        $customer = $request->user('customer');

        return Inertia::render('client/appointment-requests/create', [
            'customerAddress' => $customer->address,
            'organizationPaymentCollectionMethod' => $customer->organization->payment_collection_method?->value,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $customer = $request->user('customer');

        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.label' => ['required', 'string', 'max:150'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
            'items.*.icon' => ['nullable', 'string', Rule::enum(ServiceIcon::class)],
            'items.*.is_custom' => ['nullable', 'boolean'],
            'requested_start_at' => ['nullable', 'date', 'after:now'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'proposed_price' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            // Flux de paiement complet (2026-12-27) : `payment_collection_method` (qui le client
            // paie) devient nullable — résolu plus bas avec repli sur le défaut d'organisation,
            // jamais une suppression du choix client existant (voir le bloc après validation).
            // `payment_timing` (avant/après) reste un choix exclusivement client, sans défaut.
            'payment_collection_method' => ['nullable', Rule::enum(PaymentCollectionMethod::class)],
            'payment_timing' => ['required', Rule::enum(PaymentTiming::class)],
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

        $resolvedPaymentCollectionMethod = $validated['payment_collection_method']
            ?? $customer->organization->payment_collection_method?->value;

        if ($resolvedPaymentCollectionMethod === null) {
            throw ValidationException::withMessages([
                'payment_collection_method' => 'Please choose how you will pay.',
            ]);
        }

        $disk = (string) config('filesystems.default');

        $title = Str::limit(
            collect($validated['items'])->map(fn (array $item) => "{$item['quantity']}x {$item['label']}")->implode(', '),
            150,
            '',
        );

        $appointmentRequest = DB::transaction(function () use ($customer, $validated, $disk, $request, $title, $resolvedPaymentCollectionMethod) {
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
                'service_id' => null,
                'title' => $title,
                'requested_start_at' => $validated['requested_start_at'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'proposed_price' => $validated['proposed_price'] ?? null,
                'payment_collection_method' => $resolvedPaymentCollectionMethod,
                'payment_timing' => $validated['payment_timing'],
                'voice_disk' => $voice !== null ? $disk : null,
                'voice_path' => $voicePath,
                'voice_duration_seconds' => $validated['voice_duration_seconds'] ?? null,
                'voice_mime_type' => $voice?->getMimeType(),
            ]);

            foreach ($validated['items'] as $item) {
                AppointmentRequestItem::create([
                    'organization_id' => $customer->organization_id,
                    'appointment_request_id' => $appointmentRequest->id,
                    'icon' => $item['icon'] ?? null,
                    'label' => $item['label'],
                    'quantity' => $item['quantity'],
                    'is_custom' => $item['is_custom'] ?? false,
                ]);
            }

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

        // Flux de paiement complet (2026-12-27) : pour "avant le travail", payer EST
        // l'acceptation — ce bouton n'est jamais la bonne voie, voir
        // `ClientAppointmentRequestPaymentProofController::store()`.
        abort_if(
            $appointmentRequest->payment_timing === PaymentTiming::BeforeWork,
            409,
            'Pay the invoice to confirm this job.',
        );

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
            'payment_collection_method' => $appointmentRequest->payment_collection_method?->value,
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
    public function declineOffer(Request $request, int $appointmentRequest, CancelInvoice $cancelInvoice): RedirectResponse
    {
        $customer = $request->user('customer');

        $appointmentRequest = $customer->appointmentRequests()->findOrFail($appointmentRequest);

        abort_unless($appointmentRequest->status === AppointmentRequestStatus::AwaitingPriceAcceptance, 409);

        $appointmentRequest->update([
            'status' => AppointmentRequestStatus::Declined,
            'reviewed_at' => now(),
        ]);

        // Flux de paiement complet (2026-12-27) : une demande "avant le travail" refusée ne doit
        // jamais laisser une facture payable traîner dans l'espace client — `priceSetBy` reste
        // l'acteur de l'annulation (même raisonnement que `JobOfferRespondedNotification`
        // ci-dessous, déjà envoyée en son nom).
        $invoice = $appointmentRequest->invoice;

        if ($invoice !== null && $invoice->status->canTransitionTo(InvoiceStatus::Cancelled) && $appointmentRequest->priceSetBy !== null) {
            $cancelInvoice->handle($invoice, $appointmentRequest->priceSetBy);
        }

        $appointmentRequest->priceSetBy?->notify(new JobOfferRespondedNotification($appointmentRequest, false));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Offer declined.']);

        return to_route('client.appointments.index');
    }
}
