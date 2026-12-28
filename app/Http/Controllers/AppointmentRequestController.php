<?php

namespace App\Http\Controllers;

use App\Actions\Invoices\CancelInvoice;
use App\Actions\Invoices\CreateInvoiceFromJob;
use App\Actions\Invoices\IssueInvoice;
use App\Enums\AppointmentRequestStatus;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentTiming;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Models\OrganizationMember;
use App\Notifications\JobRequestDeclinedNotification;
use App\Notifications\JobRequestPriceOfferedNotification;
use App\Support\JobJourneyStep;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Demandes de mission soumises par un client depuis le portail (owner request, 2026-12-24) —
 * jamais une mission créée directement par le client. Lot 2 (rework, 2026-12-25, autorisation
 * explicite) : owner/manager ne crée plus la mission directement en "approuvant" — ils envoient
 * une offre ferme (prix, date/heure, employé pressenti), et seule l'acceptation EXPLICITE du
 * client (`ClientAppointmentRequestController::acceptOffer()`) crée la véritable `Appointment`
 * (toujours via `CreateAppointment`, inchangée). Un refus net sans offre reste possible depuis
 * `pending` directement (`decline()`, inchangé).
 */
class AppointmentRequestController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('create', Appointment::class);

        $requests = AppointmentRequest::query()
            ->with([
                'customer:id,name', 'service:id,name', 'photos', 'items', 'offeredMember.user:id,name',
                // Flux de paiement complet (2026-12-27) : vocabulaire unifié `JobJourneyStep`,
                // calculé sans requête supplémentaire — voir `JobJourneyStep::forRequest()`.
                'invoice.paymentProofs', 'appointment.invoices.paymentProofs',
            ])
            ->orderByRaw("CASE WHEN status = 'pending' THEN 0 WHEN status = 'awaiting_price_acceptance' THEN 1 ELSE 2 END")
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (AppointmentRequest $appointmentRequest) => [
                ...$appointmentRequest->toArray(),
                'currency' => $appointmentRequest->organization->currency,
                'photo_urls' => $appointmentRequest->photos->map(fn ($photo) => route('appointment-requests.photos.show', [$appointmentRequest->id, $photo->id])),
                // Lot 5 (2026-12-25) : note vocale facultative déposée par le client à la demande.
                'voice_url' => $appointmentRequest->hasVoiceNote()
                    ? route('appointment-requests.voice.show', $appointmentRequest->id)
                    : null,
                'journey_step' => JobJourneyStep::forRequest($appointmentRequest),
            ]);

        return Inertia::render('appointment-requests/index', [
            'requests' => $requests,
            'members' => OrganizationMember::query()
                ->where('organization_id', $request->user()->activeOrganization()?->id)
                ->where('status', 'active')
                ->with('user:id,name')
                ->get(['id', 'user_id']),
        ]);
    }

    public function showPhoto(int $appointmentRequest, int $photo): StreamedResponse
    {
        $appointmentRequest = AppointmentRequest::findOrFail($appointmentRequest);

        Gate::authorize('create', Appointment::class);

        $photo = $appointmentRequest->photos()->findOrFail($photo);

        return Storage::disk($photo->disk)->response($photo->path, $photo->original_filename, [
            'Content-Type' => $photo->mime_type,
            'Content-Disposition' => 'inline; filename="'.addslashes($photo->original_filename).'"',
        ]);
    }

    public function showVoice(int $appointmentRequest): StreamedResponse
    {
        $appointmentRequest = AppointmentRequest::findOrFail($appointmentRequest);

        Gate::authorize('create', Appointment::class);

        abort_unless($appointmentRequest->hasVoiceNote(), 404);

        return Storage::disk($appointmentRequest->voice_disk)->response($appointmentRequest->voice_path, null, [
            'Content-Type' => $appointmentRequest->voice_mime_type,
        ]);
    }

    /**
     * Owner/manager envoie une offre ferme : prix (accepté tel que proposé par le client, ou
     * ajusté), date/heure, employé pressenti. Rien n'est encore créé — voir
     * `ClientAppointmentRequestController::acceptOffer()`.
     *
     * Retour terrain (2026-12-26) : le prix reste modifiable tant que le client n'a pas accepté —
     * appelable à nouveau depuis `awaiting_price_acceptance` (pas seulement `pending`), jamais
     * une fois `approved` (la vraie mission existe déjà à ce stade, voir `acceptOffer()`) ni
     * `declined`. Chaque appel écrase simplement l'offre précédente et renotifie le client.
     */
    public function offerPrice(
        Request $request,
        int $appointmentRequest,
        CreateInvoiceFromJob $createInvoiceFromJob,
        IssueInvoice $issueInvoice,
        CancelInvoice $cancelInvoice,
    ): RedirectResponse {
        Gate::authorize('create', Appointment::class);

        $appointmentRequest = AppointmentRequest::findOrFail($appointmentRequest);

        $isRevision = $appointmentRequest->status === AppointmentRequestStatus::AwaitingPriceAcceptance;

        abort_unless(
            in_array($appointmentRequest->status, [AppointmentRequestStatus::Pending, AppointmentRequestStatus::AwaitingPriceAcceptance], true),
            409,
        );

        $validated = $request->validate([
            'final_price' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'offered_start_at' => ['required', 'date'],
            'offered_member_id' => [
                'required',
                'integer',
                Rule::exists('organization_members', 'id')->where(
                    fn ($query) => $query->where('organization_id', $request->user()->activeOrganization()?->id)->where('status', 'active'),
                ),
            ],
        ]);

        $organization = $request->user()->activeOrganization();

        // Refonte des moyens de réception (2026-12-28) : jamais d'offre "payer avant" tant que
        // l'organisation n'a aucun moyen de paiement actif — le client n'aurait littéralement
        // aucun moyen de payer. Vérifié AVANT toute mutation de la demande (voir plus bas),
        // jamais après : une offre refusée ne doit laisser aucune trace de prix/statut modifié.
        if ($appointmentRequest->payment_timing === PaymentTiming::BeforeWork && ! $organization->hasActivePaymentMethod()) {
            throw ValidationException::withMessages([
                'final_price' => 'Configure at least one active payment method before sending a pay-before offer.',
            ]);
        }

        // Même garde horaire que `CreateAppointment` : la valeur arrive comme une heure murale
        // sans fuseau (`<input type="datetime-local">`), interprétée dans le fuseau de
        // l'organisation puis convertie en UTC pour le stockage.
        $organizationTimezone = $organization->timezone;

        $appointmentRequest->update([
            'final_price' => $validated['final_price'],
            'offered_start_at' => Carbon::parse($validated['offered_start_at'], $organizationTimezone)->utc(),
            'offered_member_id' => $validated['offered_member_id'],
            'price_set_by' => $request->user()->id,
            'price_set_at' => now(),
            'status' => AppointmentRequestStatus::AwaitingPriceAcceptance,
        ]);

        // Paiement "avant le travail" (flux de paiement complet, 2026-12-27) : le client doit
        // recevoir le montant et les moyens de paiement DÈS la mise à prix, jamais après une
        // acceptation explicite (voir `ClientAppointmentRequestController::acceptOffer()`, qui
        // refuse désormais ce chemin pour ce choix de paiement — payer EST l'acceptation). Une
        // révision de prix remplace entièrement la facture précédente plutôt que de la modifier
        // en place, jamais une fois une preuve de paiement est déjà en cours d'examen.
        if ($appointmentRequest->payment_timing === PaymentTiming::BeforeWork) {
            $existingInvoice = $appointmentRequest->invoice;

            if ($existingInvoice !== null) {
                abort_if(
                    $existingInvoice->status === InvoiceStatus::PaymentPendingVerification,
                    409,
                    'A payment proof is already pending review for this request — review it before changing the price.',
                );

                if ($existingInvoice->status->canTransitionTo(InvoiceStatus::Cancelled)) {
                    $cancelInvoice->handle($existingInvoice, $request->user());
                }
            }

            $invoice = $createInvoiceFromJob->handle($request->user(), $appointmentRequest->fresh());
            $issueInvoice->handle($invoice, $request->user());
        }

        $appointmentRequest->customer->notify(new JobRequestPriceOfferedNotification($appointmentRequest, $isRevision));

        Inertia::flash('toast', ['type' => 'success', 'message' => $isRevision ? 'Updated price offer sent to the customer.' : 'Price offer sent to the customer.']);

        return to_route('appointment-requests.index');
    }

    public function decline(Request $request, int $appointmentRequest): RedirectResponse
    {
        Gate::authorize('create', Appointment::class);

        $appointmentRequest = AppointmentRequest::findOrFail($appointmentRequest);

        abort_if(in_array($appointmentRequest->status, [AppointmentRequestStatus::Approved, AppointmentRequestStatus::Declined], true), 409);

        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);

        $appointmentRequest->update([
            'status' => AppointmentRequestStatus::Declined,
            'decline_reason' => $validated['reason'] ?? null,
            'reviewed_at' => now(),
        ]);

        $appointmentRequest->customer->notify(new JobRequestDeclinedNotification($appointmentRequest));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Request declined.']);

        return to_route('appointment-requests.index');
    }
}
