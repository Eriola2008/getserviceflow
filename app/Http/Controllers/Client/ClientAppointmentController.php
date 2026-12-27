<?php

namespace App\Http\Controllers\Client;

use App\Actions\Appointments\ConfirmAppointmentByCustomer;
use App\Enums\AppointmentRequestStatus;
use App\Exceptions\Appointments\InvalidAppointmentTransitionException;
use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\AppointmentMessage;
use App\Models\AppointmentPhoto;
use App\Models\AppointmentRequest;
use App\Models\Organization;
use App\Notifications\JobCancellationRequestedNotification;
use App\Notifications\JobMessageReceivedNotification;
use App\Notifications\JobRescheduleRequestedNotification;
use App\Support\JobJourneyStep;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Portail client (demande du porteur du projet) : TOUJOURS `$request->user('customer')
 * ->appointments()` pour résoudre une mission, jamais `Appointment::query()`/`findOrFail()` seul
 * — le Global Scope organisation ne suffit pas à isoler un client des AUTRES clients de la même
 * organisation, seul ce filtre explicite porté par la relation le garantit.
 */
class ClientAppointmentController extends Controller
{
    public function index(Request $request): Response
    {
        $customer = $request->user('customer');

        $appointments = $customer
            ->appointments()
            ->with(['service:id,name', 'assignedMembers.user:id,name'])
            ->orderByDesc('scheduled_start_at')
            ->get(['id', 'title', 'scheduled_start_at', 'scheduled_end_at', 'status', 'service_id'])
            ->map(fn (Appointment $appointment) => $this->summarize($appointment));

        // Lot 2 (rework) : demandes encore en cours (pas de catalogue imposé, négociation de prix
        // à un seul tour) — le client doit voir et pouvoir répondre à une offre ferme ici, jamais
        // sur une page séparée qu'il aurait à retrouver.
        $requests = $customer
            ->appointmentRequests()
            ->whereIn('status', [AppointmentRequestStatus::Pending, AppointmentRequestStatus::AwaitingPriceAcceptance])
            ->with(
                'offeredMember.user:id,name',
                'service:id,name',
                // Flux de paiement complet (2026-12-27) : `JobJourneyStep` a besoin de l'intégralité
                // de l'invoice (pas juste `id,status`) pour résoudre `paymentProofs` — voir
                // `JobJourneyStep::forRequest()`.
                'invoice.paymentProofs',
                'appointment.invoices.paymentProofs',
            )
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (AppointmentRequest $appointmentRequest) => [
                'id' => $appointmentRequest->id,
                'title' => $appointmentRequest->title ?? $appointmentRequest->service?->name,
                'status' => $appointmentRequest->status->value,
                'proposed_price' => $appointmentRequest->proposed_price,
                'final_price' => $appointmentRequest->final_price,
                'offered_start_at' => $appointmentRequest->offered_start_at,
                'offered_member' => $appointmentRequest->offeredMember?->user?->name,
                'payment_collection_method' => $appointmentRequest->payment_collection_method?->value,
                'payment_timing' => $appointmentRequest->payment_timing?->value,
                'invoice_id' => $appointmentRequest->invoice_id,
                'invoice_status' => $appointmentRequest->invoice?->status?->value,
                'journey_step' => JobJourneyStep::forRequest($appointmentRequest),
                'currency' => $appointmentRequest->organization->currency,
            ]);

        return Inertia::render('client/appointments/index', [
            'appointments' => $appointments,
            'requests' => $requests,
            // Retour terrain (2026-12-26) : le client doit voir comment payer dès que le prix lui
            // est offert (pas seulement plus tard sur la facture) s'il a choisi de payer
            // directement l'entreprise — jamais affiché pour "cash to employee", voir la page.
            'paymentDetails' => $this->paymentDetails($customer->organization),
        ]);
    }

    /**
     * @return array{mobile_money_number: string|null, mobile_money_network: string|null, beneficiary_name: string|null, bank_name: string|null, bank_account_name: string|null, bank_account_number: string|null, card_link: string|null, cash_accepted: bool, instructions: string|null}
     */
    private function paymentDetails(?Organization $organization): array
    {
        return [
            'mobile_money_number' => $organization?->payment_mobile_money_number,
            'mobile_money_network' => $organization?->payment_mobile_money_network,
            'beneficiary_name' => $organization?->payment_beneficiary_name,
            'bank_name' => $organization?->payment_bank_name,
            'bank_account_name' => $organization?->payment_bank_account_name,
            'bank_account_number' => $organization?->payment_bank_account_number,
            'card_link' => $organization?->payment_card_link,
            'cash_accepted' => (bool) $organization?->payment_cash_accepted,
            'instructions' => $organization?->payment_instructions,
        ];
    }

    public function show(Request $request, int $appointment): Response
    {
        $appointment = $request->user('customer')
            ->appointments()
            ->with([
                'service:id,name',
                'assignedMembers.user:id,name',
                'statusHistory',
                'photos',
                'messages',
            ])
            ->findOrFail($appointment);

        return Inertia::render('client/appointments/show', [
            'appointment' => [
                ...$this->summarize($appointment),
                'payment_collection_method' => $appointment->payment_collection_method?->value,
                'description' => $appointment->description,
                'address' => $appointment->address ?? $request->user('customer')->address,
                'cancellation_reason' => $appointment->cancellation_reason,
                'assigned_member' => $appointment->assignedMembers->first()?->user->name,
                'status_history' => $appointment->statusHistory->map(fn ($entry) => [
                    'id' => $entry->id,
                    'old_status' => $entry->old_status,
                    'new_status' => $entry->new_status,
                    'created_at' => $entry->created_at,
                ]),
                'photos' => $appointment->photos->map(fn (AppointmentPhoto $photo) => [
                    'id' => $photo->id,
                    'photo_type' => $photo->photo_type,
                    'created_at' => $photo->created_at,
                ]),
                'messages' => $appointment->messages->map(fn (AppointmentMessage $message) => [
                    'id' => $message->id,
                    'author_type' => $message->author_type,
                    'author_name' => $message->author_name,
                    'body' => $message->body,
                    'created_at' => $message->created_at,
                ]),
                'can' => [
                    'confirm' => $appointment->status->value === 'scheduled',
                    'requestReschedule' => in_array($appointment->status->value, ['scheduled', 'confirmed'], true),
                    'requestCancellation' => in_array($appointment->status->value, ['scheduled', 'confirmed'], true),
                ],
            ],
            // Même raison que `index()` ci-dessus : reste visible tant que le job est en cours,
            // jusqu'à ce que le client ait effectivement payé.
            'paymentDetails' => $this->paymentDetails($appointment->organization),
        ]);
    }

    public function confirm(Request $request, int $appointment, ConfirmAppointmentByCustomer $action): RedirectResponse
    {
        $appointment = $request->user('customer')->appointments()->findOrFail($appointment);

        try {
            $action->handle($appointment);
        } catch (InvalidAppointmentTransitionException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Job confirmed. Thank you!']);

        return back();
    }

    public function requestReschedule(Request $request, int $appointment): RedirectResponse
    {
        $appointment = $request->user('customer')->appointments()->findOrFail($appointment);

        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);

        $appointment->organization->notifyOwnersAndManagers(
            new JobRescheduleRequestedNotification($appointment, $validated['reason'] ?? null),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => "We've let the team know — they'll be in touch."]);

        return back();
    }

    public function requestCancellation(Request $request, int $appointment): RedirectResponse
    {
        $appointment = $request->user('customer')->appointments()->findOrFail($appointment);

        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);

        $appointment->organization->notifyOwnersAndManagers(
            new JobCancellationRequestedNotification($appointment, $validated['reason'] ?? null),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => "We've let the team know — they'll be in touch."]);

        return back();
    }

    public function sendMessage(Request $request, int $appointment): RedirectResponse
    {
        $customer = $request->user('customer');
        $appointment = $customer->appointments()->findOrFail($appointment);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ]);

        $message = AppointmentMessage::create([
            'organization_id' => $appointment->organization_id,
            'appointment_id' => $appointment->id,
            'author_type' => 'customer',
            'author_name' => $customer->name,
            'body' => $validated['body'],
        ]);

        $appointment->organization->notifyOwnersAndManagers(new JobMessageReceivedNotification($message));

        return back();
    }

    public function showPhoto(Request $request, int $appointment, int $photo): StreamedResponse
    {
        $appointment = $request->user('customer')->appointments()->findOrFail($appointment);
        $photo = AppointmentPhoto::where('appointment_id', $appointment->id)->findOrFail($photo);

        return Storage::disk($photo->disk)->response($photo->path, $photo->original_filename, [
            'Content-Type' => $photo->mime_type,
            'Content-Disposition' => 'inline; filename="'.addslashes($photo->original_filename).'"',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function summarize(Appointment $appointment): array
    {
        return [
            'id' => $appointment->id,
            'title' => $appointment->title,
            'service_name' => $appointment->service?->name,
            'scheduled_start_at' => $appointment->scheduled_start_at,
            'scheduled_end_at' => $appointment->scheduled_end_at,
            'status' => $appointment->status->value,
            'status_label' => $appointment->status->label(),
            'assigned_member' => $appointment->assignedMembers->first()?->user->name,
            // AJOUT 2 E : durée réelle visible par le client aussi, jamais recalculée à la main
            // ici (même source que les pages owner/employé, `Appointment::actualDurationMinutes()`).
            'started_at' => $appointment->started_at,
            'actual_duration_minutes' => $appointment->actualDurationMinutes(),
        ];
    }
}
